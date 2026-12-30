# 012 電路急修室

**先遮去提示，再改一件事。** 學生先預測燈會否亮起，操作後沿線找證據，最後關掉流動亮點再解釋。可先進行三個展台，毋須掌握公式。

| 站 | 給學生的挑戰 | 教師找甚麼證據 |
|---|---|---|
| 1 開關 | 保持開關閉合，只拔去回線。燈會怎樣？ | 按「找通路」，由正極開始逐個點按接點，指出哪一段中斷。接回後再試。 |
| 2 材料 | 四種文具中，哪一件可接通？ | 先記下預測，輪流試金屬萬字夾、擦膠、鋁箔及塑膠尺。說明模型如何把材料分為導體及絕緣體。 |
| 3 分流 | 兩盞燈都亮起，怎樣只取走 A 而保留 B？ | 先試串聯，再試並聯。比較兩次的 B，從正極經 B 找回負極的路。列印兩次實驗圖，請同伴指出關鍵的分岔。 |
| P 並聯 | A 斷路，B 的電流、功率和總電流如何變化？ | 理想電池的電壓固定。B 的電流和功率保持不變，總電流下降。 |
| S 串聯 | 只增加 B 的電阻。A 和 B 的電流還相同嗎？ | 同一路徑電流相同。用兩次量度說明總電阻和兩端電壓的關係。 |
| F 故障 | 兩盞都不亮，哪一處值得先查？ | 觀察電勢差和開關，先具體指出一個懷疑位置，再修理。請學生說明哪一次量度排除了另一個原因。 |
| W 自由接線 | 一個開關能同時控制兩燈嗎？ | 接好後閉合及打開一次，再改接法。請同伴取走一盞燈，預測另一盞會怎樣。 |

## 展示和模型

參考[香港科學館磁電廊教師手冊](https://hk.science.museum/documents/Education-Resource/Teachers-Guide/EM_Teacher_TC.pdf)的操作與觀察、[Exploratorium Circuit Boards](https://www.exploratorium.edu/tinkering/projects/circuit-boards)的組合試驗，以及 [PhET 直流電路](https://phet.colorado.edu/en/simulations/circuit-construction-kit-dc)的可視化。這裏用自行繪製的元件和模擬，沒有複製展品。課程可參考[教育局科學教育學習領域指引](https://www.edb.gov.hk/attachment/tc/curriculum-development/kla/science-edu/SEKLACG_CHI_2017.pdf#page=109)。由定性觀察至電勢差及功率是分層活動，無需在同一堂完成。

- 點的方向表示電源外部的傳統電流，點的移動用來比較相對大小。它不表示電子實際移動、能量包或電流逐點傳到下一個燈泡。逐格按鈕只控制視覺提示。
- 「找通路」由目前的元件及開關狀態產生可走的路線。亮點、光暈和儀表與電路計算相連。燈泡是固定電阻，理想導線無電阻，電池沒有內阻。光暈只示意相對功率。
- 例如 3 V 電源及兩個 18 Ω 燈泡串聯，電流約 83 mA。並聯時每支約 167 mA。鬆開 A 後，並聯的 B 仍有約 167 mA。可請學生用「兩次試驗中只改了甚麼」完整解釋。
- 遇到短路只作提示，不能按顯示推斷真實安全電流。請在模擬中試驗，切勿以實物短接電池或利用市電操作。

## 維護

`lesson/electrics.mjs` 合併同電位節點並求解。`lesson/profile.mjs` 將前三站的選擇轉成同一種電路。`lesson/path-lab.mjs` 處理找通路和觀察圖，`lesson/exhibit.mjs` 及 `lesson/bench.mjs` 分別處理入門展台和進階工作台。更新時核對 `app/paths.test.ts`、`checks/logic.mjs`、`checks/trace.mjs` 和 014 的雙電路示意圖。

## 電壓和探針

1. 首三站按「看電壓」。打開開關、接好回線時，燈泡電流為零，開關兩端卻有 3 V。若再拔掉回線，兩個斷口之間的導線沒有連到任何一極，模型無法確定它的電勢。畫面會顯示「未定」。
2. 進階工作台選「量度」。按兩個圓形端子、接點按鈕，或直接按圖中元件。試按「對調探針」，再比較表格中的電壓大小。量度模式下，點按圖中元件只會量度。右方或下方的實驗控制仍可改動設定。
3. 自由接線會分別模擬開關的兩種狀態。成功條件為閉合時兩盞均亮、斷開時兩盞均熄滅，且兩種狀態都沒有短路。「給我提示」會按接線提供一個方向。請學生實際切換開關並拍下兩張快照。
4. 保留進度請下載作品並核對檔案。未確認下載前，離開提示會保留。離線使用請保留整個資料夾。

**Voltage and probes.** Choose Volts at the first three stations. An open switch can have 3 V across it with zero current. Two gaps may isolate a wire whose potential is unknown. On the advanced benches, select Probe and tap two terminals or a part on the diagram. Swap probes to compare signs with voltage magnitudes in the table. The separate controls still change the circuit. Free build checks both switch positions, excluding shorts. Capture the two states and explain the result. Download and verify the work file before leaving. Keep the entire folder for offline use.
