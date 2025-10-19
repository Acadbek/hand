import numpy as np
import json
import os
from pathlib import Path

# 1. SIZNING .NPY FAYLLARINGIZ PAPKASI
# Skript 'data' papkasi bilan bir joyda turgani uchun shunday yozamiz
SOURCE_DATA_PATH = Path('data') 

# 2. KONVERTATSIYA QILINGAN .JSON FAYLLARNI SAQLASH JOYI
# 'public' papkasi ichida 'test_data' nomli yangi jild yaratiladi
REACT_PUBLIC_PATH = Path('public/test_data') 

# --- Skriptning qolgan qismiga tegmang ---

# Chiqish papkasini yaratish
REACT_PUBLIC_PATH.mkdir(parents=True, exist_ok=True)
print(f"Konvertatsiya qilingan fayllar {REACT_PUBLIC_PATH} ga saqlanadi.")

# 'data' (MP_Data) ichidagi har bir harakat (action) papkasini topish
action_folders = [f for f in SOURCE_DATA_PATH.iterdir() if f.is_dir()]
if not action_folders:
    print(f"Xatolik: '{SOURCE_DATA_PATH}' ichida papkalar topilmadi.")

for action_folder in action_folders:
    action_name = action_folder.name
    print(f"'{action_name}' ishlanmoqda...")

    # Har bir harakat ichidagi sekvensiyalarni (0, 1, 2...) topish
    for sequence_folder in action_folder.iterdir():
        if not sequence_folder.is_dir():
            continue
        
        sequence_name = sequence_folder.name
        all_frames = []

        # Sekvensiya ichidagi barcha .npy fayllarni raqam bo'yicha tartiblash
        try:
            frame_files = sorted(
                list(sequence_folder.glob('*.npy')), 
                key=lambda f: int(f.stem) # '0.npy', '1.npy' bo'yicha tartiblash
            )
        except ValueError:
            print(f"  Diqqat: '{sequence_folder}' ichida notartib nomli fayllar bor. O'tkazib yuborildi.")
            continue

        if not frame_files:
            print(f"  Sekvensiya {sequence_name} bo'sh. O'tkazib yuborildi.")
            continue

        # Har bir .npy faylni o'qish va list'ga qo'shish
        for npy_file in frame_files:
            try:
                frame_data = np.load(npy_file)
                all_frames.append(frame_data.tolist()) # list'ga o'tkazish
            except Exception as e:
                print(f"  Xatolik: {npy_file} o'qilmadi: {e}")

        # Barcha kadrlarni bitta JSON faylga saqlash
        output_filename = f"{action_name}_{sequence_name}.json"
        output_path = REACT_PUBLIC_PATH / output_filename
        
        try:
            with open(output_path, 'w') as f:
                json.dump(all_frames, f) # list'ni JSON qilib saqlash
            print(f"  ✅ '{output_filename}' saqlandi ({len(all_frames)} kadr).")
        except Exception as e:
            print(f"  ❌ Xatolik: {output_filename} saqlanmadi: {e}")

print("\nBarcha ma'lumotlar JSON formatiga o'girildi.")
print(f"Endi React ilovangizni ishga tushiring.")
