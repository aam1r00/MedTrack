import os
import glob
import re

directories = [
    'frontend/src/pages/*.jsx',
    'frontend/src/components/*.jsx'
]

replacements = [
    (r'text-slate-950', 'text-gray-900'),
    (r'text-slate-900', 'text-gray-900'),
    (r'text-slate-800', 'text-gray-800'),
    (r'text-slate-700', 'text-gray-700'),
    (r'text-slate-600', 'text-gray-600'),
    (r'text-slate-500', 'text-gray-500'),
    (r'bg-slate-50', 'bg-gray-50'),
    (r'bg-slate-100', 'bg-gray-100'),
    (r'bg-slate-200', 'bg-gray-200'),
    (r'bg-slate-300', 'bg-gray-300'),
    (r'border-slate-300', 'border-gray-300'),
    (r'border-slate-400', 'border-gray-400'),
    (r'border-slate-500', 'border-gray-500'),
    
    # Catch any leftover emerald/teal
    (r'emerald', 'blue'),
    (r'teal', 'blue'),
    (r'purple', 'blue'),
    
    # And maybe some amber -> yellow if needed, but amber is fine for warnings.
]

for d in directories:
    for filepath in glob.glob(d):
        if 'Navbar.jsx' in filepath or 'Login.jsx' in filepath:
            continue
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        for old, new in replacements:
            content = re.sub(old, new, content)
            
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
            
print("Theme replace step 2.")
