# Release history

This repository documents the evolution of **CA FIRM 360 → NexaFirm**. The source archive bundle currently available to publish contains eight snapshots. Each archive is paired with an extracted source tree in the bundle.

| Version | Extracted source files | Archive size | SHA-256 |
|---|---:|---:|---|
| v0.2 | 44 | 38,946 bytes | `64aee501d4bb9e3626f0540a360501c2d7fc4679ae7dca7690e67909dcb4f896` |
| v0.3 | 44 | 40,350 bytes | `1f256eaf858401f6b054f349275e34b3a8145c59aac9698cc00574d587b1d242` |
| v0.4 | 46 | 41,006 bytes | `3a3a9242ecd1029fac77d09e13dd31f66cfa8bdee643ef5a3935f5df51e0f8a7` |
| v0.5 | 47 | 44,076 bytes | `94dff4bfd230144707d92a34b19e6514d1768be115d23f68daa80e23e4992ea2` |
| v0.7 | 52 | 52,671 bytes | `dfbdd8c43ce9b324fe221b557f60029bd5b7c65a327ff389039e18f077cbe44e` |
| v0.8 | 63 | 77,463 bytes | `f934774c4c593bc911955b1c0471c97b183e89728b2b22e9821f594b73c4a42a` |
| v0.9 | 69 | 82,178 bytes | `cdee475d0eae147201f6b7fd85d7f6fd1a6fb34a8c72a2bc6025b231bbdde020` |
| v1.0 | 87 | 117,052 bytes | `ec0af5e13b96f661cb0040ee4c32eea4b99065536625a7fc49abb1e493c297db` |

**v0.6 was not supplied** and is intentionally omitted. No version has been fabricated.

## How to read the history

- `versions/<version>/` is intended to contain the extracted source for that snapshot.
- `releases/ca-firm-360-<version>.zip` is intended to preserve the original archive byte-for-byte.
- `releases/SHA256SUMS.txt` records checksums so archive integrity can be checked.
- Snapshots are historical and should remain immutable. Future development belongs in the current NexaFirm application, not by silently rewriting old snapshots.

## Publication status

The repository currently contains the project overview and governance documents. The historical source trees and ZIP archives are present in the prepared repository bundle but have **not yet been pushed to GitHub**. Do not treat the version links above as published until those files appear in the GitHub repository.
