# Retained publication check

This disposable sandbox verifies retained delivery publication in isolation. The
publication check confirms that the delivery workflow publishes the retained
change from this sandbox.

From the repository root, run the existing test suite:

```sh
node --test
```

No dependency installation is needed. The test command checks the application
locally; it does not publish the delivery.
