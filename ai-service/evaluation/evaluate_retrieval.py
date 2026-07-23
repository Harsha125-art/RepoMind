import json
import csv
import os
import sys

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# So Python can import your project modules
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from app import hybrid_search
# -----------------------------
# Load benchmark questions
# -----------------------------
with open("evaluation/retrieval_questions.json", "r") as f:
    questions = json.load(f)

top1 = 0
top3 = 0
top5 = 0

rows = []

print("=" * 80)

for idx, item in enumerate(questions):

    question = item["question"]
    repo = item["repo"]
    expected = item["expected_file"]

    print(f"\nQuestion {idx+1}")

    print(question)

    results = hybrid_search(question, repo)

    retrieved = []

    for r in results[:5]:

        file = r["meta"]["path"].replace("\\", "/").split("/")[-1]

        retrieved.append(file)

    print("Expected:", expected)

    print("Retrieved:", retrieved)

    if expected in retrieved[:1]:
        top1 += 1

    if expected in retrieved[:3]:
        top3 += 1

    if expected in retrieved[:5]:
        top5 += 1

    rows.append({
        "Question": question,
        "Expected": expected,
        "Top1": retrieved[0] if len(retrieved)>0 else "",
        "Top2": retrieved[1] if len(retrieved)>1 else "",
        "Top3": retrieved[2] if len(retrieved)>2 else "",
        "Top4": retrieved[3] if len(retrieved)>3 else "",
        "Top5": retrieved[4] if len(retrieved)>4 else "",
    })

total = len(questions)

print("\n")
print("="*80)

print("RESULTS")

print("="*80)

print(f"Total Questions : {total}")

print(f"Recall@1 : {top1/total:.2%}")

print(f"Recall@3 : {top3/total:.2%}")

print(f"Recall@5 : {top5/total:.2%}")

# -----------------------------
# Save CSV
# -----------------------------

with open("evaluation/results.csv","w",newline="") as csvfile:

    writer = csv.DictWriter(csvfile,fieldnames=rows[0].keys())

    writer.writeheader()

    writer.writerows(rows)

print("\nSaved evaluation/results.csv")