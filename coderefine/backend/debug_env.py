"""
Run this from your backend folder:
  python debug_env.py

It will tell you exactly what's wrong and fix it.
"""
import os
import sys
from pathlib import Path

print("\n" + "="*60)
print("  CodeRefine — API Key Diagnostic Tool")
print("="*60)

# Show current working directory
cwd = Path.cwd()
print(f"\n📁 You are running from:\n   {cwd}")

# Look for .env in multiple places
search_paths = [
    cwd / ".env",
    cwd.parent / ".env",
    cwd / "backend" / ".env",
    Path(__file__).parent / ".env",
]

found_env = None
for p in search_paths:
    if p.exists():
        print(f"\n✅ Found .env at:\n   {p}")
        found_env = p
        break

if not found_env:
    print("\n❌ No .env file found! Creating one now...")
    env_path = cwd / ".env"
    key = input("\n👉 Paste your OpenRouter API key (from https://openrouter.ai/keys): ").strip()
    if key:
        with open(env_path, "w") as f:
            f.write(f"OPENROUTER_API_KEY={key}\n")
            f.write("OPENROUTER_MODEL=deepseek/deepseek-coder\n")
            f.write("FRONTEND_URL=http://localhost:5173\n")
        print(f"\n✅ Created .env at: {env_path}")
        found_env = env_path
    else:
        print("No key entered. Exiting.")
        sys.exit(1)

# Read and show .env contents (masking the key)
print(f"\n📄 Contents of {found_env}:")
with open(found_env, "r") as f:
    lines = f.readlines()

for line in lines:
    line = line.strip()
    if not line or line.startswith("#"):
        continue
    if "API_KEY" in line and "=" in line:
        k, v = line.split("=", 1)
        v = v.strip().strip('"').strip("'")
        if v and v != "your_openrouter_api_key_here":
            print(f"   {k}=sk-or-v1-***{v[-6:]}  ✅")
        else:
            print(f"   {k}=  ❌  (EMPTY or placeholder!)")
            new_key = input(f"\n👉 Enter your real API key for {k}: ").strip()
            if new_key:
                # Rewrite the file with the real key
                new_lines = []
                for l in lines:
                    if l.strip().startswith(k):
                        new_lines.append(f"{k}={new_key}\n")
                    else:
                        new_lines.append(l)
                with open(found_env, "w") as f:
                    f.writelines(new_lines)
                print(f"✅ Updated {k} in {found_env}")
    else:
        print(f"   {line}")

# Now test loading it
print("\n🔄 Testing dotenv load...")
from dotenv import load_dotenv
load_dotenv(dotenv_path=found_env, override=True)
key_loaded = os.getenv("OPENROUTER_API_KEY", "").strip().strip('"').strip("'")

if key_loaded and key_loaded != "your_openrouter_api_key_here":
    print(f"✅ Key loaded successfully: sk-or-v1-***{key_loaded[-6:]}")
    print("\n🎉 Everything looks good! Now restart your backend:")
    print(f"   uvicorn main:app --reload --port 8000")
else:
    print("❌ Key still not loading. Writing a fresh .env now...")
    new_key = input("\n👉 Paste your API key one more time: ").strip()
    with open(found_env, "w", encoding="utf-8") as f:
        f.write(f"OPENROUTER_API_KEY={new_key}\n")
        f.write("OPENROUTER_MODEL=deepseek/deepseek-coder\n")
        f.write("FRONTEND_URL=http://localhost:5173\n")
    print(f"✅ Saved fresh .env to {found_env}")
    print("\n🎉 Restart your backend now:")
    print("   uvicorn main:app --reload --port 8000")

print("\n" + "="*60 + "\n")