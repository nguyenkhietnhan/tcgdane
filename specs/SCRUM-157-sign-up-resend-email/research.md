# Research

- **Decision:** branch in the resend action, not in the library. **Rationale:** the library returns `{status: true}` without calling any callback for a verified or unknown address when signed out, so there is no hook. **Alternative:** change the on-screen note only; rejected, the collector still gets nothing.
- **Decision:** 500 ms floor around the new send. **Rationale:** matches the library's signed-out minimum, so timing does not separate the cases.
