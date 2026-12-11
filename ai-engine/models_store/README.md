# models_store/

Trained model artifacts, versioned by `src/hariget_ai/registry/model_registry.py`:

```
models_store/<domain>/<version>/model.cbm
models_store/<domain>/<version>/metadata.json
```

Everything except `.gitkeep` and `README.md` files is gitignored - trained
artifacts are reproducible build outputs (`python -m hariget_ai.models.<domain>.train`),
not source, and should not be committed. See `../ARCHITECTURE.md` for the
full versioning convention.
