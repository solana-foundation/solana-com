//! LiteSVM in the browser.
//!
//! Built for `wasm32-wasip1`: the Solana runtime reads the clock for its
//! metrics, which Rust's std only provides on WASI targets. The page supplies
//! the handful of WASI calls it needs (clock, random bytes, console output) in
//! src/lib/mmf-demo/svm/wasi.ts, and calls the C-ABI functions below. The
//! TypeScript side then presents the chain as a JSON-RPC endpoint
//! (src/lib/mmf-demo/svm/transport.ts), so the demo's client code runs against
//! it exactly as it would against a cluster.
//!
//! Calling convention: byte inputs are written into memory from `mmf_alloc`;
//! string outputs (JSON or an error message) are left in a buffer read through
//! `mmf_out_ptr` / `mmf_out_len`. Functions return 0 on success.

use std::cell::RefCell;

use base64::{engine::general_purpose::STANDARD as B64, Engine};
use litesvm::LiteSVM;
use serde_json::json;
use solana_address::Address;
use solana_clock::Clock;
use solana_transaction::versioned::VersionedTransaction;

thread_local! {
    static CHAINS: RefCell<Vec<Option<LiteSVM>>> = const { RefCell::new(Vec::new()) };
    static OUT: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) };
}

fn set_out(s: impl Into<String>) {
    OUT.with(|o| *o.borrow_mut() = s.into().into_bytes());
}

/// # Safety
/// `ptr` must point to `len` readable bytes from `mmf_alloc`.
unsafe fn bytes<'a>(ptr: *const u8, len: usize) -> &'a [u8] {
    if len == 0 {
        &[]
    } else {
        std::slice::from_raw_parts(ptr, len)
    }
}

/// # Safety
/// `ptr` must point to 32 readable bytes.
unsafe fn address(ptr: *const u8) -> Address {
    let mut a = [0u8; 32];
    a.copy_from_slice(bytes(ptr, 32));
    Address::from(a)
}

fn with_chain<T>(handle: u32, f: impl FnOnce(&mut LiteSVM) -> T) -> Option<T> {
    CHAINS.with(|c| c.borrow_mut().get_mut(handle as usize).and_then(|s| s.as_mut()).map(f))
}

// ---- memory -------------------------------------------------------------------

#[no_mangle]
pub extern "C" fn mmf_alloc(len: usize) -> *mut u8 {
    let mut v = Vec::<u8>::with_capacity(len.max(1));
    let p = v.as_mut_ptr();
    std::mem::forget(v);
    p
}

/// # Safety
/// `ptr` and `len` must come from one `mmf_alloc` call.
#[no_mangle]
pub unsafe extern "C" fn mmf_free(ptr: *mut u8, len: usize) {
    drop(Vec::from_raw_parts(ptr, 0, len.max(1)));
}

#[no_mangle]
pub extern "C" fn mmf_out_ptr() -> *const u8 {
    OUT.with(|o| o.borrow().as_ptr())
}

#[no_mangle]
pub extern "C" fn mmf_out_len() -> usize {
    OUT.with(|o| o.borrow().len())
}

// ---- chains ---------------------------------------------------------------------

/// A fresh chain with the builtins, sysvars and default SPL programs, its
/// clock set to `unix_timestamp`. Returns a handle.
#[no_mangle]
pub extern "C" fn svm_new(unix_timestamp: i64) -> u32 {
    let mut svm = LiteSVM::new();
    let mut clock: Clock = svm.get_sysvar();
    clock.unix_timestamp = unix_timestamp;
    svm.set_sysvar(&clock);
    CHAINS.with(|c| {
        let mut chains = c.borrow_mut();
        chains.push(Some(svm));
        (chains.len() - 1) as u32
    })
}

#[no_mangle]
pub extern "C" fn svm_free(handle: u32) {
    CHAINS.with(|c| {
        if let Some(slot) = c.borrow_mut().get_mut(handle as usize) {
            *slot = None;
        }
    });
}

/// Deploys an SBF program at `program_id`, replacing any bundled program there.
///
/// # Safety
/// Pointers must reference 32 bytes and `elf_len` bytes respectively.
#[no_mangle]
pub unsafe extern "C" fn svm_add_program(handle: u32, program_id: *const u8, elf: *const u8, elf_len: usize) -> i32 {
    let id = address(program_id);
    let elf = bytes(elf, elf_len);
    match with_chain(handle, |svm| svm.add_program(id, elf)) {
        Some(Ok(())) => 0,
        Some(Err(e)) => {
            set_out(format!("could not load program {id}: {e:?}"));
            1
        }
        None => {
            set_out("no such chain");
            2
        }
    }
}

/// # Safety
/// `to` must reference 32 bytes.
#[no_mangle]
pub unsafe extern "C" fn svm_airdrop(handle: u32, to: *const u8, lamports: u64) -> i32 {
    let to = address(to);
    match with_chain(handle, |svm| svm.airdrop(&to, lamports).map(|_| ())) {
        Some(Ok(())) => 0,
        Some(Err(e)) => {
            set_out(format!("airdrop failed: {:?}", e.err));
            1
        }
        None => 2,
    }
}

/// Leaves the latest blockhash (base58) in the output buffer.
#[no_mangle]
pub extern "C" fn svm_blockhash(handle: u32) -> i32 {
    match with_chain(handle, |svm| svm.latest_blockhash().to_string()) {
        Some(h) => {
            set_out(h);
            0
        }
        None => 2,
    }
}

#[no_mangle]
pub extern "C" fn svm_slot(handle: u32) -> u64 {
    with_chain(handle, |svm| svm.get_sysvar::<Clock>().slot).unwrap_or(0)
}

#[no_mangle]
pub extern "C" fn svm_unix_timestamp(handle: u32) -> i64 {
    with_chain(handle, |svm| svm.get_sysvar::<Clock>().unix_timestamp).unwrap_or(0)
}

/// Moves the clock forward and expires the blockhash, so a transaction after
/// the jump never shares a signature with an identical one before it.
#[no_mangle]
pub extern "C" fn svm_warp(handle: u32, seconds: i64) -> i64 {
    with_chain(handle, |svm| {
        let mut clock: Clock = svm.get_sysvar();
        clock.unix_timestamp += seconds;
        svm.set_sysvar(&clock);
        svm.expire_blockhash();
        clock.unix_timestamp
    })
    .unwrap_or(0)
}

/// Executes a signed wire transaction and leaves JSON in the output buffer:
/// `{ ok, signature, logs, unitsConsumed, err?, errText? }`, `err` in the
/// JSON-RPC TransactionError shape.
///
/// # Safety
/// `wire` must reference `len` bytes.
#[no_mangle]
pub unsafe extern "C" fn svm_send_transaction(handle: u32, wire: *const u8, len: usize) -> i32 {
    let tx: VersionedTransaction = match bincode::deserialize(bytes(wire, len)) {
        Ok(tx) => tx,
        Err(e) => {
            set_out(format!("bad transaction: {e}"));
            return 1;
        }
    };
    let signature = tx.signatures.first().map(|s| s.to_string()).unwrap_or_default();
    let out = with_chain(handle, |svm| match svm.send_transaction(tx) {
        Ok(meta) => json!({
            "ok": true,
            "signature": signature,
            "logs": meta.logs,
            "unitsConsumed": meta.compute_units_consumed,
        }),
        Err(failed) => json!({
            "ok": false,
            "signature": signature,
            "logs": failed.meta.logs,
            "unitsConsumed": failed.meta.compute_units_consumed,
            "err": serde_json::to_value(&failed.err).unwrap_or(serde_json::Value::Null),
            "errText": format!("{:?}", failed.err),
        }),
    });
    match out {
        Some(v) => {
            set_out(v.to_string());
            0
        }
        None => 2,
    }
}

/// Returns 1 and leaves `{ lamports, owner, executable, space, data }` (data
/// in base64) in the output buffer if the account exists, 0 if it does not.
///
/// # Safety
/// `at` must reference 32 bytes.
#[no_mangle]
pub unsafe extern "C" fn svm_get_account(handle: u32, at: *const u8) -> i32 {
    let at = address(at);
    match with_chain(handle, |svm| svm.get_account(&at)).flatten() {
        Some(a) => {
            set_out(
                json!({
                    "lamports": a.lamports,
                    "owner": a.owner.to_string(),
                    "executable": a.executable,
                    "space": a.data.len(),
                    "data": B64.encode(&a.data),
                })
                .to_string(),
            );
            1
        }
        None => 0,
    }
}
