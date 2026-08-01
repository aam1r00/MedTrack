import os
import glob
import re

directories = [
    'frontend/src/pages/*.jsx',
    'frontend/src/components/*.jsx'
]

replacements = [
    (r'text-white', 'text-gray-900'),
    (r'text-slate-100', 'text-gray-900'),
    (r'text-slate-200', 'text-gray-800'),
    (r'text-slate-300', 'text-gray-700'),
    (r'text-slate-400', 'text-gray-600'),
    (r'bg-slate-950', 'bg-white'),
    (r'bg-slate-900', 'bg-white'),
    (r'bg-slate-800\/60', 'bg-gray-50'),
    (r'bg-slate-800\/40', 'bg-gray-50'),
    (r'bg-slate-800', 'bg-gray-50'),
    (r'bg-slate-700', 'bg-gray-100'),
    (r'border-slate-800\/60', 'border-gray-200'),
    (r'border-slate-800', 'border-gray-200'),
    (r'border-slate-700\/80', 'border-gray-200'),
    (r'border-slate-700\/60', 'border-gray-200'),
    (r'border-slate-700', 'border-gray-300'),
    (r'border-slate-600', 'border-gray-300'),
    (r'divide-slate-800\/60', 'divide-gray-200'),
    (r'divide-slate-800', 'divide-gray-200'),
    
    # Emerald -> Blue
    (r'text-emerald-400', 'text-blue-700'),
    (r'text-emerald-300', 'text-blue-600'),
    (r'bg-emerald-600', 'bg-blue-700'),
    (r'bg-emerald-500\/10', 'bg-blue-50'),
    (r'bg-emerald-500\/20', 'bg-blue-100'),
    (r'bg-emerald-500', 'bg-blue-600'),
    (r'border-emerald-500\/20', 'border-blue-200'),
    (r'border-emerald-500\/30', 'border-blue-300'),
    (r'border-emerald-500\/50', 'border-blue-400'),
    (r'border-emerald-500', 'border-blue-500'),
    (r'shadow-emerald-600\/30', 'shadow-blue-600/30'),
    (r'shadow-emerald-500\/20', 'shadow-blue-500/20'),
    
    # Amber -> Yellow (Keep warning colors but standardize)
    (r'text-amber-400', 'text-amber-700'),
    (r'text-amber-300', 'text-amber-600'),
    (r'text-amber-200', 'text-amber-800'),
    
    # Cyan/Teal -> Blue variants (Since no purple/emerald)
    (r'text-cyan-400', 'text-blue-600'),
    (r'text-cyan-300', 'text-blue-600'),
    (r'text-teal-400', 'text-blue-600'),
    (r'text-teal-300', 'text-blue-600'),
    (r'bg-cyan-500\/10', 'bg-blue-50'),
    (r'bg-teal-500\/10', 'bg-blue-50'),
    
    # Purple -> Blue
    (r'bg-purple-400', 'bg-blue-500'),
    
    # Rose -> Red
    (r'text-rose-400', 'text-red-600'),
    (r'bg-rose-500\/10', 'bg-red-50'),
    (r'bg-rose-500\/15', 'bg-red-50'),
]

for d in directories:
    for filepath in glob.glob(d):
        if 'Navbar.jsx' in filepath or 'Login.jsx' in filepath:
            continue # Already manually updated
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            
        for old, new in replacements:
            content = re.sub(old, new, content)
            
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
            
print("Theme replaced.")
