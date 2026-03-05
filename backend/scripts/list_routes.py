import importlib
m = importlib.import_module('app.main')
app = m.app
for r in app.routes:
    print(r.path)
