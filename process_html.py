import os
import glob
import re

source_dir = r"c:\Users\hesham\Desktop\phishing_app\phishing_app\phishing_gui"
dest_dir = r"c:\Users\hesham\Desktop\phishing_app\phishing_app\templates"

if not os.path.exists(dest_dir):
    os.makedirs(dest_dir)

html_files = [
    "index.html", "url_check.html", "login.html", "signup.html", "about.html", "contactus.html"
]

def replace_static(match):
    src = match.group(1)
    # Don't touch absolute URLs or data URIs
    if src.startswith("http") or src.startswith("data:") or src.startswith("{{"):
        return match.group(0)
    return match.group(0).replace(src, f"{{{{ url_for('static', filename='{src}') }}}}")

for filename in html_files:
    filepath = os.path.join(source_dir, filename)
    if not os.path.exists(filepath):
        print(f"Skipping {filename}, not found.")
        continue
    
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
        
    # Remove Email Checker list item from navbar
    # E.g. <li><a href="email.html" data-key="nav_email" data-description="تحليل رسائل البريد الإلكتروني">فحص البريد الإلكتروني</a></li>
    content = re.sub(r'<li[^>]*><a href="email\.html".*?</a></li>\s*', '', content)
    
    # Replace src="...", href="..." with Flask url_for
    content = re.sub(r'src="([^"]+\.(png|js|css|jpg|jpeg|gif))"', replace_static, content)
    # href for css or favicon
    content = re.sub(r'href="([^"]+\.(css|png|ico))"', replace_static, content)
    # url('bg1.png') in inline styles
    content = re.sub(r"url\('([^']+)'\)", lambda m: f"url('{{{{ url_for('static', filename='{m.group(1)}') }}}}')" if not m.group(1).startswith("http") else m.group(0), content)
    
    dest_path = os.path.join(dest_dir, filename)
    with open(dest_path, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f"Processed and saved {filename} to templates.")
