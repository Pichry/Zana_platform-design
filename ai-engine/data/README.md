# data/

Dataset storage, following the versioning convention described in
`../ARCHITECTURE.md`:

```
data/raw/<domain>/<version>/...
data/processed/<domain>/<version>/...
```

Everything under `raw/` and `processed/` except `.gitkeep` and `README.md`
files is gitignored - real/private datasets must never be committed to this
repository. As of Phase 1, no real datasets exist here; all three trainable
models train on synthetic data generated in-process by
`src/hariget_ai/data_synthetic/generators.py`.
