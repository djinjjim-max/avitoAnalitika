import re, sys, io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# Open the orders list HTML
with open(r'c:\Users\pc\Desktop\avitoAnalitika\avito_full-html_page_2026-06-01_19-07-49.html', 'r', encoding='utf-8') as f:
    html = f.read()

# Find the first few order-row matches and print their full HTML block
matches = list(re.finditer(r'data-marker="order-row"', html))
print(f"Total order rows: {len(matches)}")

for idx, match in enumerate(matches[:5]):
    start = match.start()
    # Find next order-row or end of list
    next_match = re.search(r'data-marker="order-row"', html[start+20:])
    end = start + next_match.start() + 20 if next_match else start + 3000
    block = html[start:end]
    
    print(f"\n--- Order Row {idx+1} (Length {len(block)}) ---")
    
    # Let's print all lines containing text, images, links or status
    lines = block.replace('><', '>\n<').split('\n')
    for line in lines:
        line_clean = line.strip()
        if line_clean and any(kw in line_clean.lower() for kw in ['status', 'title', 'href', 'src', 'price', 'руб', '₽', 'img', 'alt', 'data-marker']):
            print(f"  {line_clean[:200]}")
