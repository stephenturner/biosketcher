import sys
sys.path.insert(0, '/tmp/claude-0/s/253633041032/scratchpad/agent-a')
import lib, importlib
mods = sys.argv[1:] or ['cells', 'immune', 'organelles', 'microbes', 'molecules']
for m in mods:
    importlib.import_module(m).run()
print(len(lib.REG))
lib.write_manifest('/home/user/biosketcher/library/original/manifest-a.json')
