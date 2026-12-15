"""Build the backlog workbook (xlsx) from backlog_data.py for import into a Sheet."""
import os, sys, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from backlog_data import EPICS, S, T, SPRINTS
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.worksheet.datavalidation import DataValidation

HDR = PatternFill("solid", fgColor="F3F3F3")
WRAP = Alignment(wrap_text=True, vertical="top")
TOP = Alignment(vertical="top")
STATUSES = '"To Do,In Progress,In Review,Done"'

wb = Workbook()

# ---------- Огляд ----------
ov = wb.active; ov.title = "Огляд"
ov.sheet_view.showGridLines = False
ov.column_dimensions["A"].width = 3
ov["B2"] = "Курсомір: беклог MVP"; ov["B2"].font = Font(size=16, bold=True)
ov["B3"] = "Статуси змінюйте на аркушах «Історії» та «Задачі», і цифри тут оновляться самі."
ov["B3"].font = Font(italic=True, color="666666")
kpi = [
 ("SP у MVP", "=SUMIFS('Історії'!C2:C200,'Історії'!H2:H200,\"v1.0\")", None),
 ("SP виконано", "=SUMIFS('Історії'!C2:C200,'Історії'!H2:H200,\"v1.0\",'Історії'!E2:E200,\"Done\")", None),
 ("Прогрес", "=IF(B5=0,0,C5/B5)", "0%"),
 ("Задач", "=COUNTA('Задачі'!A2:A300)", None),
 ("Задач для Claude Code", "=COUNTIF('Задачі'!D2:D300,\"Claude Code\")", None),
 ("Частка ШІ (M-05)", "=F5/(E5-COUNTIF('Задачі'!H2:H300,\"PM\")-COUNTIF('Задачі'!H2:H300,\"Research\")-COUNTIF('Задачі'!H2:H300,\"Review\")-COUNTIF('Задачі'!H2:H300,\"Buffer\"))", "0%"),
 ("План, год", "=SUM('Задачі'!E2:E300)", "0.0"),
 ("Факт, год", "=SUM('Задачі'!J2:J300)", "0.0"),
]
for i, (lab, f, fmt) in enumerate(kpi):
    col = chr(ord("B") + i)
    ov[f"{col}4"] = lab; ov[f"{col}4"].font = Font(color="666666")
    ov[f"{col}5"] = f; ov[f"{col}5"].font = Font(size=14, bold=True)
    if fmt: ov[f"{col}5"].number_format = fmt
    ov.column_dimensions[col].width = 16
ov["B7"] = "Спринти"; ov["B7"].font = Font(size=12, bold=True)
hdr = ["Спринт", "Початок", "Кінець", "Ціль спринту", "План SP", "Done SP", "Ємність, год", "План, год", "Факт, год"]
for j, h in enumerate(hdr):
    c = ov.cell(row=8, column=2 + j, value=h); c.fill = HDR
for i, (sid, d1, d2, goal, cap) in enumerate(SPRINTS):
    r = 9 + i
    ov.cell(row=r, column=2, value=sid)
    for k, d in ((3, d1), (4, d2)):
        dd, mm, yy = map(int, d.split("."))
        ov.cell(row=r, column=k, value=datetime.date(yy, mm, dd)).number_format = "DD.MM.YYYY"
    ov.cell(row=r, column=5, value=goal).alignment = WRAP
    ov.cell(row=r, column=6, value=f"=SUMIFS('Історії'!C2:C200,'Історії'!D2:D200,B{r})")
    ov.cell(row=r, column=7, value=f"=SUMIFS('Історії'!C2:C200,'Історії'!D2:D200,B{r},'Історії'!E2:E200,\"Done\")")
    ov.cell(row=r, column=8, value=cap)
    ov.cell(row=r, column=9, value=f"=SUMIFS('Задачі'!E2:E300,'Задачі'!F2:F300,B{r})").number_format = "0.0"
    ov.cell(row=r, column=10, value=f"=SUMIFS('Задачі'!J2:J300,'Задачі'!F2:F300,B{r})").number_format = "0.0"
    for cc in range(2, 11):
        if cc != 5: ov.cell(row=r, column=cc).alignment = TOP
last = 8 + len(SPRINTS)
t = Table(displayName="Sprints", ref=f"B8:J{last}")
t.tableStyleInfo = TableStyleInfo(name="TableStyleLight1", showRowStripes=False)
ov.add_table(t)
ov.column_dimensions["E"].width = 44
for col in "CD": ov.column_dimensions[col].width = 12

# ---------- Епіки ----------
ep = wb.create_sheet("Епіки")
eh = ["ID", "Епік", "Цінність для користувача / проєкту", "Реліз", "SP", "Історій", "Done SP"]
for j, h in enumerate(eh): ep.cell(row=1, column=1 + j, value=h).fill = HDR
for i, e in enumerate(EPICS):
    r = 2 + i
    ep.cell(row=r, column=1, value=e[0]); ep.cell(row=r, column=2, value=e[1])
    ep.cell(row=r, column=3, value=e[2]).alignment = WRAP
    ep.cell(row=r, column=4, value=e[3])
    ep.cell(row=r, column=5, value=f"=SUMIFS('Історії'!C2:C200,'Історії'!G2:G200,A{r})")
    ep.cell(row=r, column=6, value=f"=COUNTIF('Історії'!G2:G200,A{r})")
    ep.cell(row=r, column=7, value=f"=SUMIFS('Історії'!C2:C200,'Історії'!G2:G200,A{r},'Історії'!E2:E200,\"Done\")")
    for cc in (1, 2, 4, 5, 6, 7): ep.cell(row=r, column=cc).alignment = TOP
t = Table(displayName="Epics", ref=f"A1:G{1+len(EPICS)}"); t.tableStyleInfo = TableStyleInfo(name="TableStyleLight1"); ep.add_table(t)
ep.freeze_panes = "A2"
for col, w in zip("ABCDEFG", (7, 28, 52, 8, 7, 9, 9)): ep.column_dimensions[col].width = w

# ---------- Історії ----------
st = wb.create_sheet("Історії")
sh = ["ID", "User story", "SP", "Спринт", "Статус", "Пріоритет", "Епік", "Реліз", "Критерії приймання (Given / When / Then)", "Вимоги PRD"]
for j, h in enumerate(sh): st.cell(row=1, column=1 + j, value=h).fill = HDR
for i, s in enumerate(S):
    sid, epic, story, ac, prio, sp, spr, rel, fr = s
    row = [sid, story, sp, spr, "To Do", prio, epic, rel, ac, fr]
    for j, v in enumerate(row):
        c = st.cell(row=2 + i, column=1 + j, value=v)
        c.alignment = WRAP if j in (1, 8) else TOP
n = 1 + len(S)
t = Table(displayName="Stories", ref=f"A1:J{n}"); t.tableStyleInfo = TableStyleInfo(name="TableStyleLight1"); st.add_table(t)
dv = DataValidation(type="list", formula1=STATUSES, allow_blank=True); st.add_data_validation(dv); dv.add(f"E2:E{n}")
dv2 = DataValidation(type="list", formula1='"Must,Should,Could,Won\'t"', allow_blank=True); st.add_data_validation(dv2); dv2.add(f"F2:F{n}")
st.freeze_panes = "C2"
for col, w in zip("ABCDEFGHIJ", (7, 46, 5, 9, 11, 9, 6, 7, 70, 16)): st.column_dimensions[col].width = w

# ---------- Задачі ----------
tk = wb.create_sheet("Задачі")
th = ["ID", "Задача", "Історія", "Виконавець", "Оцінка, год", "Спринт", "Статус", "Тип", "Залежить від", "Факт, год", "PR"]
for j, h in enumerate(th): tk.cell(row=1, column=1 + j, value=h).fill = HDR
for i, x in enumerate(T):
    tid, us, name, typ, who, hrs, spr, dep = x
    row = [tid, name, us, who, hrs, spr, "To Do", typ, dep, None, None]
    for j, v in enumerate(row):
        c = tk.cell(row=2 + i, column=1 + j, value=v)
        c.alignment = WRAP if j == 1 else TOP
    tk.cell(row=2 + i, column=5).number_format = "0.0#"
    tk.cell(row=2 + i, column=10).number_format = "0.0#"
n = 1 + len(T)
t = Table(displayName="Tasks", ref=f"A1:K{n}"); t.tableStyleInfo = TableStyleInfo(name="TableStyleLight1"); tk.add_table(t)
dv3 = DataValidation(type="list", formula1=STATUSES, allow_blank=True); tk.add_data_validation(dv3); dv3.add(f"G2:G{n}")
dv4 = DataValidation(type="list", formula1='"Claude Code,PM,PM + Claude,—"', allow_blank=True); tk.add_data_validation(dv4); dv4.add(f"D2:D{n}")
tk.freeze_panes = "C2"
for col, w in zip("ABCDEFGHIJK", (7, 52, 8, 13, 10, 9, 11, 9, 13, 9, 10)): tk.column_dimensions[col].width = w

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "kursomir-backlog.xlsx")
wb.save(out); print(out)
