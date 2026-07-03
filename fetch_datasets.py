"""Fetch samples from HF datasets for evaluation"""
from datasets import load_dataset
import json

print("=" * 60)
print("1. FinePersonas-SocialAI - Supporter 类型")
print("=" * 60)
try:
    ds2 = load_dataset("plaguss/FinePersonas-SocialAI-test", "format_sft_supporter", split="train", streaming=True)
    for i, row in enumerate(ds2):
        if i >= 3: break
        print(f"\n--- Sample {i+1} ---")
        print(f"Persona: {str(row.get('persona',''))[:200]}")
        print(f"Post: {str(row.get('post',''))[:150]}")
        print(f"Reply (Supporter): {str(row.get('interaction_supporter',''))[:200]}")
except Exception as e:
    print(f"Error: {e}")

print("\n\n" + "=" * 60)
print("2. FinePersonas-SocialAI - Troll 类型")
print("=" * 60)
try:
    ds2 = load_dataset("plaguss/FinePersonas-SocialAI-test", "format_sft_troll", split="train", streaming=True)
    for i, row in enumerate(ds2):
        if i >= 3: break
        print(f"\n--- Sample {i+1} ---")
        print(f"Persona: {str(row.get('persona',''))[:200]}")
        print(f"Post: {str(row.get('post',''))[:150]}")
        print(f"Reply (Troll): {str(row.get('interaction_troll',''))[:200]}")
except Exception as e:
    print(f"Error: {e}")

print("\n\n" + "=" * 60)
print("3. FinePersonas-SocialAI - Alarmist 类型")
print("=" * 60)
try:
    ds2 = load_dataset("plaguss/FinePersonas-SocialAI-test", "format_sft_alarmist", split="train", streaming=True)
    for i, row in enumerate(ds2):
        if i >= 3: break
        print(f"\n--- Sample {i+1} ---")
        print(f"Persona: {str(row.get('persona',''))[:200]}")
        print(f"Post: {str(row.get('post',''))[:150]}")
        print(f"Reply (Alarmist): {str(row.get('interaction_alarmist',''))[:200]}")
except Exception as e:
    print(f"Error: {e}")

print("\n\n" + "=" * 60)
print("4. PersonaHub_PersonalLLM（多样化人设库）")
print("=" * 60)
try:
    ds3 = load_dataset("andrewsiah/PersonaHub_PersonalLLM", split="train", streaming=True)
    for i, row in enumerate(ds3):
        if i >= 5: break
        print(f"\n--- Sample {i+1} ---")
        for k, v in row.items():
            print(f"  {k}: {str(v)[:180]}")
except Exception as e:
    print(f"Error: {e}")

print("\n\n" + "=" * 60)
print("5. PersonaHub Persona（aifeifei798）")
print("=" * 60)
try:
    ds4 = load_dataset("aifeifei798/persona-hub-persona", split="train", streaming=True)
    for i, row in enumerate(ds4):
        if i >= 5: break
        print(f"\n--- Sample {i+1} ---")
        for k, v in row.items():
            print(f"  {k}: {str(v)[:180]}")
except Exception as e:
    print(f"Error: {e}")
    # Try slim version
    try:
        ds4 = load_dataset("aifeifei798/persona-hub-persona", "slim", split="train", streaming=True)
        for i, row in enumerate(ds4):
            if i >= 5: break
            print(f"\n--- Sample {i+1} ---")
            for k, v in row.items():
                print(f"  {k}: {str(v)[:180]}")
    except Exception as e2:
        print(f"slim also failed: {e2}")

print("\n\n✅ Done!")
