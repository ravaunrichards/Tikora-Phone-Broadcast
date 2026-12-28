# VoIP SDK binaries

This directory organizes the vendor VoIP SDK runtime by architecture. The original SDK binary is not committed yet because the GitHub connector cannot accept the 40.28 MiB source DLL as a single binary upload in this session.

- `VoipSDK32Bit/VoIPSDK.dll` — expected 32-bit (x86) binary; the supplied source DLL was inspected and identified as x86.
- `VoipSDK64Bit/` — reserved for a genuine vendor-provided 64-bit build. Do not copy or rename the x86 DLL into this folder; that would not make it 64-bit.

The original DLL must be added byte-for-byte without modification. Verify its SHA-256 before and after transfer.