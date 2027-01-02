# 電路急修室 · Circuit Bench

由亮起一盞燈開始。看電流、測材料、比較分流，再用兩支探針找出故障。

Light a lamp, trace current, test materials and compare branches. Then use two probes to diagnose a fault.

低壓直流模擬。燈泡作固定電阻，光暈表示相對功率。不可用作實物接線指引。

A DC model with fixed lamp resistances. Glow represents relative power. Not instructions for wiring hardware.

## DD365 012 · 2027-01-12 · 本機候選版

先在三個展台觀察開關、材料和分支。發光小點表示傳統電流，並非電子或能量。進入進階工作台後，點按兩個接點便可拉線；按導線移除。量度工具顯示兩點的電勢差。點按燈泡模擬斷路。對照前後兩張接線快照，列印探究紀錄。理想電源短路時停止求解。模型忽略燈絲溫度、電池內阻及瞬態電流。

The first three stations explore switches, materials and paths. Dots represent conventional current. Use the advanced bench to compare readings and snapshots. Ideal low-voltage simulation only.

操作教學在頂列。教師備課提供 5、10、20 分鐘的引導。作品檔保留所有題目的可編輯內容，取消下載後仍須保護未儲存內容。關閉前請先核對檔案。教師只分享題目，沒有即時遙控或收集資料。

### 生活任務 · Missions

首頁、W 站和自由搭建都有「生活任務」。按裝置下方的題目開始，在接線圖改一項設定或修好一條支路。點按照片可隨時在實景調節光度和溫度。實景上的燈、風扇、指示燈和蜂鳴器由對應編號的元件控制。照片上的波紋代表蜂鳴器通電。聲音預設關閉。

Choose Missions at home, on station W or in Free build. Pick either job under a device, edit a control or repair its wiring. Select the picture to change light and temperature on the installed device. The photo uses the labelled components in your circuit. Ripples indicate power at the buzzer. Sound starts muted.

先估計「剛好達到門檻」會怎樣，再按「測試」。每次以同一電路測試多個條件，並額外檢查所有可能令開關或目標改變的光度和溫度組合。手動測試題會試兩個 S1 位置。選一行重播環境並核對實際讀數。捲動到元件設定或在手機點按感應開關，就能調整方向和門檻。手機的「元件盤」可展開及收起。

Predict what will happen exactly at the boundary. Test uses one design under several conditions and also checks every combination of light and temperature intervals where a switch or target could change. Manual override tasks try both S1 positions. Pick a row to replay its conditions. On a phone, tap a sensor for its settings and use Parts to open or fold the tray.

在本機首頁或 `en.html` 後加上 `?build=1&mission=pier#W` 可開啟首題。將 `pier` 換成下表任一代號可直達該題。所有題目都可以獨立試做。

Append `?build=1&mission=pier#W` to the local index or `en.html`. Replace `pier` with any code below. The jobs are independent.

| 裝置 · Device | 第一題 · First job | 第二題 · Second job |
| --- | --- | --- |
| 海濱步道 · Harbour walk | `pier`　35% 或以下亮燈 · Light at 35% or less | `pier2`　白天測燈 · Daytime override |
| 天台溫室 · Rooftop greenhouse | `glasshouse`　28 °C 起通風 · Vent from 28 °C | `glasshouse2`　30 °C 起送風，80–90 mA · Set the fan current from 30 °C |
| 雪糕運送箱 · Delivery box | `cargo`　接回警報支路 · Repair the alert | `cargo2`　斷開蜂鳴器，保留紅燈 · Keep the light when the buzzer is disconnected |
| 花園貓屋 · Cat shelter | `shelter`　冷時加熱 · Heat when cold | `shelter2`　加熱指示燈 · Indicate heater power |
| 濕地觀察站 · Wetland lookout | `camera`　日間綠燈 · Green in daylight | `camera2`　明亮且炎熱才啟動基地測試器 · Test alert only in bright, hot weather |
| 單車隧道 · Cycle tunnel | `tunnel`　獨立燈光和排風 · Separate light and fan | `tunnel2`　暗或熱時亮燈 · Light in dim or hot conditions |

#### 教師參考 · Teaching notes

- 低壓模型的 P 和 T 各有兩個可互換的開關接點。模擬內置感應器及控制器，沒有模擬裸光敏或熱敏電阻的伏安特性。控制器由另一電源供電，耗電、反應時間和遲滯均忽略。綠色橫線表示閉合。通電還須有電源、通路及合適極性。
- 光度是 0–100% 的相對值。溫度為 −10 至 50 °C。按滑桿兩旁按鈕或方向鍵，每次改變一格。「≤」和「≥」均包括門檻。風扇和電暖板不會反過來改變實驗室的設定。
- 先固定 24 °C，比較海濱燈在 35% 和 36% 的讀數。3 V 電源和 2.0 V 黃色 LED 模組讀到 10 mA 和 0 mA。溫室第二題以 3 V 驅動 24 Ω 風扇，加 12 Ω 串聯電阻可得約 83.3 mA。試讓學生解釋為何 10 至 13 Ω 都可接受。
- 濕地基地的兩條件測試可把 P 和 T 串聯控制蜂鳴器。隧道第二題可讓另一個 T 與 P 並聯控制燈。請學生選一個只改變單項輸入的反例，分辨兩種設計。
- 插圖和數值用於課堂推理。溫度並非食物保存、寵物保暖或設備安全標準。模擬不會取得相機、麥克風或裝置感應器的資料。只在程式內實驗。

The interchangeable terminals of P and T are the contacts of a sensor-controlled switch. They do not model the resistance of a bare LDR or thermistor. Separate controller power, delays and hysteresis are ignored. The green bar means closed. Current also needs a source, a path and the right polarity. Light is a relative 0–100%. The temperature input spans −10 to 50 °C. Both comparisons include equality. Arrow keys and the adjacent buttons change one unit. Heating and ventilation do not feed back into the inputs.

Keep 24 °C fixed and compare the pier light at 35% and 36%. With a 3 V cell and the 2.0 V yellow LED module, expect 10 mA then zero. In the greenhouse, a 24 Ω fan and a 12 Ω series setting draw about 83.3 mA from 3 V. Why would settings from 10 to 13 Ω all pass? Try two switches in series for the lookout buzzer and in parallel for the second tunnel lamp task. Ask for a counterexample that changes just one input.

The generated illustrations and thresholds support reasoning in this simulation. These values do not establish real food, animal or equipment safety limits. No camera, microphone or physical sensors are accessed. Work only in the simulation.

#### 儲存及核對 · Saving and verification

切換任務時會保留各題草稿和原有自由桌。儲存作品後請核對下載。`DD365-Work` v1 的 W 站可選用 `field` 保存工作桌、草稿及每題最近一次通過測試的設計和量測列。再次開啟時會重新算出讀數，並核對所有切換區間。再修改電路時仍可取回先前通過的設計。網址只傳遞起步題目。實景素材記錄見 [來源](notices/application-scenes.md)。

Switching missions keeps the original free desk and the other drafts. Save and confirm the download. The optional `field` in station W of `DD365-Work` v1 carries the desk, drafts, tested circuits and measurements. Reopening checks the computed readings and all switching intervals. If you edit a tested design, its last verified version remains available. URLs select public starting tasks only. See the [image record](notices/application-scenes.md).

### 自由搭建 · Free build

首頁或 W 站均可進入「自由搭建」。先閉合橙色開關，看看 18 Ω 燈泡的電流。把風扇拖到燈泡下方，兩端分別接到燈泡兩端。電池的電流從 166.7 mA 變為 291.7 mA，燈泡的電流有沒有改變？

Choose Free build from the home screen or station W. Close the orange switch. Inspect the 18 Ω lamp, then drag in a fan and connect it across the lamp. Battery current rises from 166.7 mA to 291.7 mA. What happens to the current through the lamp?

「試玩範例」內的電路均可修改。把下表的後綴加在本機首頁或 `en.html` 後即可直達。網址只指定起步電路，學生的設計存放在下載檔內。

Every circuit in Examples can be edited. Append one of these suffixes to the local home page or `en.html`. Links name starting circuits only. The downloaded file contains your own design.

| 起步電路 · Starting circuit | 網址後綴 · URL suffix | 可以試甚麼 · Try this |
| --- | --- | --- |
| 入夜亮燈 · Night light | `?build=1&circuit=night#W` | 比較 40% 和 41% 光度。Compare 40% and 41% light. |
| 天熱送風 · Cooling fan | `?build=1&circuit=hot#W` | 比較 27 °C 和 28 °C。Compare 27 °C and 28 °C. |
| 彩燈警報站 · Signal station | `?build=1&circuit=signal#W` | 啟用聲音，閉合 S1，再調 V1。Enable sound, close S1 and slide V1. |
| 雙色調光 · Colour studio | `?build=1&circuit=lights#W` | 改變電阻和 LED 顏色。Vary resistance and LED colours. |
| 風扇調速 · Fan control | `?build=1&circuit=speed#W` | 比較燈泡亮度和風扇轉速。Compare lamp brightness and fan speed. |
| 聲光警報 · Light & sound | `?build=1&circuit=alarm#W` | 開合警報支路，再倒轉電池。Toggle the alarm circuit, then reverse the battery. |
| 開燈任務 · Light the lamp | `?build=1#W` | 把風扇接到燈泡兩端。Add a fan across the lamp. |
| 電池串聯 · Series | `?build=1&circuit=series#W` | 量度兩組 3 V 電池外端和燈泡。Probe the outer ends of the two 3 V batteries, then the lamp. |
| 電池並聯 · Parallel | `?build=1&circuit=parallel#W` | 比較燈泡與每組電池的電壓。Compare the lamp voltage with each battery. |
| 反向串聯 · Opposing | `?build=1&circuit=opposed#W` | 只倒轉 B2，先預測燈泡的變化。Predict the effect of reversing only B2. |
| 暖風工作室 · Wind & warmth | `?build=1&circuit=studio#W` | 閉合電熱器的開關，觀察指針和風扇。Switch on the heater and watch the needle and fan. |
| 小桌 · Empty board | `?build=1&circuit=blank#W` | 可放 16 個元件及 36 條線。Use up to 16 parts and 36 wires. |
| 四倍大桌 · Large board | `?build=1&circuit=wide#W` | 可放 40 個元件及 72 條線。Use up to 40 parts and 72 wires. |

#### 彩燈、調速與警報 · Lights, speed and alarms

先試「彩燈警報站」。上方的藍色 LED 和風扇共用變阻器，下方開關只控制紅燈和蜂鳴器。先按「啟用聲音」，再閉合 S1。拖動 V1 從 12 Ω 調至 28 Ω。哪一顆燈熄滅了？點按風扇、兩顆 LED 和蜂鳴器，核對電流。

Start at Signal station. The blue LED and fan share a variable resistor. The switch controls only the red LED and the buzzer. Enable sound and close S1. Slide V1 from 12 Ω to 28 Ω. Which light goes out? Select the fan, both LEDs and the buzzer to inspect their currents.

| 元件 · Part | 實驗和模型 · Experiment and model |
| --- | --- |
| 彩色 LED · D | 左正、右負，按每一顆選色。紅、黃、綠、藍的示例起亮電壓為 1.8、2.0、2.2 和 2.8 V。正向電壓超出此值的部分加在內置的 100 Ω 限流電阻上。反接或未超過起亮電壓時，電流為零。亮度示意正向電流。Select each LED to change its colour. Left +, right −. Red, yellow, green and blue use example forward thresholds of 1.8, 2.0, 2.2 and 2.8 V. Excess voltage drives current through a built-in 100 Ω resistor. At or below threshold and in reverse the current is zero. Glow follows forward current. |
| 變阻器 · V | 把兩端串入支路，兩端可互換。選取另一個變阻器可切換桌下的滑桿。可調範圍為 0 至 200 Ω。用方向鍵或滑桿兩旁的按鈕，每次調整 1 Ω。整次拖動可一次復原。0 Ω 相當於導線。Connect either way in series. Select a variable resistor to control its slider. Drag from 0 to 200 Ω or use the side buttons or arrow keys for 1 Ω steps. Undo reverses a whole drag. At 0 Ω it behaves as an ideal wire. |
| 蜂鳴器 · Z | 左正、右負。正向電壓超過 1.5 V 時，超出的部分推動 150 Ω 負載。金色聲波表示已通電。預設靜音。按「啟用聲音」可試聽已通電的蜂鳴器，之後每次重新通電只短鳴一次。按「靜音」、離開分頁或切換活動即停。無法播放聲音時仍可讀取電流與聲波提示。Left +, right −. Excess forward voltage above 1.5 V drives a 150 Ω load. Gold waves indicate electrical activation. Sound starts muted. Enable sound to hear an active buzzer once and get one short beep each time it powers up. Mute or leave the activity or tab to stop. Visual readings work when audio is unavailable. |

兩組 3 V 電池串聯時，彩燈警報站的風扇在 12 Ω 時約為 163 mA，藍燈約為 11.1 mA。調至 28 Ω 後藍燈熄滅，風扇仍轉動。若下方開關保持閉合，紅燈和蜂鳴器保持 42 mA 和 30 mA。換到「雙色調光」試把滑桿從 169 Ω 推至 170 Ω。藍燈兩端此時剛好是 2.8 V，電流為零，紅燈仍為 10 mA。

With two 3 V batteries in series at Signal station, a 12 Ω setting gives about 163 mA through the fan and 11.1 mA through the blue LED. At 28 Ω the blue LED goes out while the fan still spins. With the lower switch closed the red LED stays at 42 mA and the buzzer at 30 mA. In Colour studio, change 169 Ω to 170 Ω. At exactly 2.8 V the blue LED carries no current. The red LED still draws 10 mA.

此處採用分段線性直流模型。若兩個未導通的模組之間有浮置接點，其電位差可能未定。功率按整個模組的端電壓與電流相乘計算。沒有模擬反向擊穿、元件損壞、真實轉速或音量。這些數值只供本模擬使用。切勿按圖為實物接線。

This piecewise-linear DC model can leave a terminal floating between two inactive modules. Power uses the voltage and current of the whole module. Breakdown, damage, actual fan speed and loudness are outside the model. These are simulation values only. Do not use the diagrams to wire hardware.

#### 操作與判讀

- 從元件盤拖入或點按加入。按元件本體查看讀數或更改設定，拖動時導線會跟隨。可逐一選取最多四組電池，分別設為 1.5、3 或 4.5 V，或倒轉極性。
- 在「接線」按兩個接點，亦可拖線。重選同一對接點或按導線便可拆線。接線點的銅環可輕按接線，也可拖動移位。交叉處互不相通。「量度」的電壓是紅端電勢減黑端電勢。沒有共同參考時顯示「未定」。
- 按「大桌」保留原設計並擴大空間。放大後可拖動空白處平移，按小地圖跳到別處，按百分比全覽。縮回小桌前，請把元件移回左上方的小桌範圍。清空保留桌面大小，復原可找回原設計。
- 用 Tab 選取，按 Enter 或空格操作。方向鍵可移動元件或平移已選取的桌面。按住 Shift 加大步幅。Delete 移除元件，Escape 取消接線。可使用元件面板的大型接點按鈕。
- 電源和導線為理想元件，燈泡的電阻固定。兩組 3 V 電池同向串聯時，18 Ω 燈泡兩端為 6 V，功率為 2 W。同向並聯時為 3 V 和 0.5 W。反向串聯的電壓可互相抵銷。多組電池時，頂部顯示負載總功率。選取個別電池可看電流及輸出或吸收功率。虛線表示理想通路的分流未定，不能推斷各電池平均分擔。電源電壓衝突或短路時，全桌暫停計算。可拆線或復原。
- 光暈示意相對功率，亮點表示傳統電流。風扇為 24 Ω，轉動示意電流方向和相對大小。電熱器為 30 Ω，沒有模擬溫度。36 Ω 指針電流計須串入支路，量程為 −500 至 +500 mA，從左端流入為正。它會改變支路電流。只想讀取原電流時，直接按該元件。
- 僅供低壓直流模擬。切勿把實物電池並聯、反接或短路。切勿使用市電。

#### Controls and readings

- Drag or tap to add parts. Select a part to inspect or adjust it. Its leads follow as it moves. Add up to four batteries, each with its own 1.5, 3 or 4.5 V setting and polarity.
- In Wire, select a pair of terminals or drag a lead. Repeat the pair or tap the wire to remove it. Tap a junction ring to connect it or drag it to move it. Crossing wires do not connect. Probe reads the red potential minus the black potential. Disconnected sections can float.
- Expand keeps your circuit. Drag empty space to pan when zoomed, tap the map to jump or tap the percentage to fit the board. Move parts into the top-left area before shrinking. Clear keeps the board size. Undo restores the previous design.
- Use Tab, Enter and Space. Arrows move the selected part or pan the focused board. Hold Shift for a larger step. Delete removes a part. Escape cancels a connection. The inspector offers larger terminal buttons.
- Batteries and wires are ideal. Lamps have fixed resistance. Two 3 V batteries in series put 6 V across an 18 Ω lamp for 2 W. In parallel they give 3 V and 0.5 W. Opposing voltages can cancel. With several sources, the top reading is total load power. Select each source to inspect its current and supplied or absorbed power. Dashed leads mark undetermined currents. Identical ideal batteries need not share equally. Incompatible voltage constraints or a short pause the simulation. Undo or remove the offending connection.
- Glow indicates relative power. Dots show conventional current. The 24 Ω fan shows direction and relative current. The 30 Ω heater does not model temperature. Insert the 36 Ω gauge in series. Its scale runs from −500 to +500 mA, positive for current entering from the left. The gauge changes the branch current. Select a part to inspect its original current directly.
- Low-voltage DC simulation only. Never parallel, reverse or short real batteries. Never use mains electricity.

「固定接線台」和「自由搭建」保存在同一份 `DD365-Work` v1 作品檔。W 的選填欄 `design` 記錄元件、接線、環境及大桌旗標。可開啟較早的固定台及單電池作品。重開時重新計算讀數。探針、縮放、暫停、聲音及選取位置為本頁工具狀態。

The original fixed bench and free build share a `DD365-Work` v1 file. The optional W `design` records the parts, leads, environment and large-board flag. Earlier fixed and single-battery work still opens. Readings are recalculated on open. Probe positions, zoom, pause, sound and selection are temporary.


### 燈塔的兩種斷口 · 約 10 分鐘

霧夜，A 燈熄滅，B 燈仍亮。單看燈光，能分辨導線鬆脫和燈泡被取走嗎？從首頁開始，金色框指出下一個可操作的位置。「定位」會把控制項帶到眼前。「提示」可切換至自由探索，七個工作台均保留。

1. 在「1 開關」按下開關，選「看電壓」，先預測，再拔去回線。比較接好和斷開時的電流及電壓。
2. 到「4 並聯」開啟「實驗紀錄」，預測拆去 A2 至 B2 的導線後兩燈會怎樣。返回電路圖，拍下原來的電路。在「接線」選 A2、B2，只拆去這條線，再拍快照。「拆線」會移除所有導線。
3. 選「量度」，先量 A1 至 A2，再量 A2 至 B2，最後對調探針。根據兩張快照的 B 行判斷流經 B 的電流有沒有改變。
4. 在「3 分流」先以串聯取下 A，然後保持燈座空着，改用並聯。按「找通路」，沿圖走到負極。回到「4 並聯」，用讀數解釋兩種斷口和 B 的通路。可列印紀錄，或下載整份作品並核對檔案。

探針顯示紅端電勢減去黑端電勢。元件表列出電壓大小。亮點只示意傳統電流。電流和電壓是不同物理量。只在低壓模型內操作，切勿以市電做實驗。

作品檔沿用 DD365-Work 第 1 版。可重開舊版四站或七站檔。舊作沒有留下的探究證據須重新取得。「看電壓」、探針位置和通路視窗只屬本次檢視。更換成不同條件的快照後須重新量度。只要仍在同一分頁，便可利用復原及重做調整。未確認下載前，離開保護仍然生效。已完成的紀錄可另開新分頁再試。學生自行判斷論據，程式只核對操作和客觀讀數，文字解釋由同學或教師討論。教師指定單站活動的連結沿用原有課堂流程。

### Two breaks at the lighthouse · 10 minutes

In fog, A goes dark while B stays lit. Can the lights alone distinguish a loose wire from a missing bulb? Start on the home screen. Find brings the highlighted control into view. Hint offers free exploration of all seven stations.

1. In 1 Switch, close the switch, turn on Volts and make a prediction before unplugging the return. Compare current and voltage before and after.
2. In 4 Parallel, open Records and predict what happens to each lamp if the A2–B2 wire is removed. Return to the board and capture the original circuit. In Wire, tap A2 and B2 to remove just that connection, then capture again. Clear removes every wire.
3. In Probe, measure A1 to A2 and A2 to B2, then swap probes. Compare the B row in both captures to decide how the current through B changed.
4. In 3 Paths, take A out in series. Leave its socket empty and switch to parallel. Trace a path to the negative terminal. Return to 4 Parallel, use readings to explain the two breaks and B’s path, then print the record or download and verify the editable work.

The probes show red potential minus black potential. The component table shows voltage magnitudes. Dots represent conventional current. Only use the low-voltage model. Never experiment with mains electricity.

DD365-Work version 1 still reads earlier four- and seven-station work. A file without supporting observations needs new measurements. The voltage view, current probe positions and tracing window are temporary tools. Replacing a capture with a different circuit requires fresh readings. Undo and redo are available in the same tab. The leave warning stays active until the download is confirmed. Retry opens a new tab. The activity checks operations and measured values. Students and teachers review the written reasoning. Assigned single-station lessons retain their original classroom workflow.

### Glow · 點亮一盞燈

燈泡和電池已接好，為何仍不亮？ 按下開關，再拔去右邊的回線。在「找通路」指出斷口，再接好導線。 沿亮點指出電流的完整路徑，找出斷口。

Why is the wired lamp still dark? Close the switch, unplug the return, use Trace to spot the gap and reconnect it. Trace the complete path and locate the break.

### Bridge · 材料測試

哪一件文具可以代替一小段導線？ 先預測，再輪流測試萬字夾、擦膠、鋁箔和塑膠尺。 找出兩種能使燈泡亮起的材料。

Which object can bridge a gap? Predict first. Then try a clip, eraser, foil and ruler. Name two materials that light the lamp.

### Paths · 分岔的路

拿走 A，怎樣讓 B 繼續亮？ 比較串聯和並聯，各取下 A 一次。按「找通路」，試從正極經 B 回到負極。 指出 B 的回路是否需要經過 A。

Can B stay on when A is removed? Take A out in each circuit. Choose Trace and try to reach − via B from +. Trace whether B needs a path through A.

### P · 並聯

鬆開 A 後，B 的功率會改變嗎？ 先保留快照，按 A 使它斷路。比較兩次 B 的電壓與電流。 哪一條完整通路仍然存在？

If A is removed, what happens to the power at B? Capture the original circuit, disconnect A and compare B’s voltage and current. Which complete path is still available?

### S · 串聯

兩個不同的電阻，哪一個電流較大？ 只改 B 的電阻，保留快照，再比較兩支燈的電流及功率。 電流相同，亮度也一定相同嗎？

Do two unequal series resistances carry different currents? Change only B’s resistance, capture a snapshot and compare currents and powers. Does equal current mean equal brightness?

### F · 故障挑戰

兩燈都不亮，一定是電池沒有電嗎？ 從量度模式開始，分別量度兩燈端電壓，再指出故障。 你的讀數排除了甚麼可能？

Do two dark lamps mean a flat battery? Measure across both lamps before identifying the fault. What did the readings rule out?

### W · 自由接線

怎樣用一個開關同時控制兩盞燈？ 把兩個端子接在一起。依次連接，令兩盞燈都能亮起。 還能設計另一種符合條件的接法嗎？

How can one switch control two lamps? Join pairs of terminals. Make both lamps light. Can you design a different solution?

Node 24, pnpm 10.33.0. Run `pnpm install --frozen-lockfile`, `pnpm test`, `pnpm dev`, or `node scripts/preview.mjs ../review-012` for a local static preview. The source is a candidate. Keep the registered slug until a portal migration has been agreed. See the classroom starter documentation below for platform integration.

## 在本機試教

這個示例毋須 AI 金鑰或登入。使用 Node.js 24 和 pnpm 10。

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm dev
```

1. 先開啟[活動](http://localhost:3651/#Glow)，操作一次再按「復原」。開啟[另一個情境](http://localhost:3651/#Bridge)，比較同一套工具如何回答兩個問題。
2. 開啟[教師備課](http://localhost:3651/?prepare=20#Glow)，選 5、10 或 20 分鐘，預覽教案，再投影第二步。
3. 用獨立視窗開啟[學生任務](http://localhost:3651/?ddstep=2#Glow)。學生保留原題並獨立操作。老師翻頁不會改變學生的答案。只有公開可達的網址才適合製作二維碼。
4. 「檔案」可儲存能繼續編輯的作品。取消下載後離頁仍應有提示。找到檔案後才確認。作答的 PDF 可自行交給老師，在教師頁匯入比較。編輯中的作品不會自動交回。
5. 示範數據留在本頁。清除、關閉、系統回收分頁或當機有機會遺失未儲存工作。離頁提示不能取代儲存。共用裝置上請妥善處理下載的檔案。

## 修改活動

- `365.json` 的 `slug` 及 `lesson/release.json` 的 `key` 和 `slug` 是已登記的入口。`workKey` 識別作品和課堂回應，請保留原值。`day` 只顯示日序，並不控制發布時間。
- 在 `lib/i18n.ts` 設定題目、教師提示、三種課時和介面用字。保留穩定的題號。變更題意時建立新題號及相容規則。
- 在 `lesson/profile.mjs` 設計操作、資料驗證、觀察摘要及呈現。在 `lesson/drawing.mjs` 和 `lesson/activity.css` 調整插圖及排版。保留不需拖曳的操作。
- `app/profile.test.ts` 要測試學科規則。`app/classroom.test.ts` 保護登入、作品、分享與師生介面。只從受信任、驗證過的結構產生圖像，匯入內容不可當作 HTML。
- 以 `pnpm test`、`pnpm build` 和 `PORTAL_URL=https://example.invalid pnpm build` 檢查兩種模式。另在真實裝置檢查觸控、鍵盤、讀屏、實際印刷及登入後的任務。審閱前不要啟用部署。

## Try a lesson locally

This example needs Node.js 24 and pnpm 10. It needs no AI key or sign-in. Run the three commands above.

1. Change one property in the [activity](http://localhost:3651/#Glow), undo, and try the [other preset](http://localhost:3651/#Bridge).
2. In the [teacher view](http://localhost:3651/?prepare=20#Glow), select 5, 10 or 20 minutes. Check the plan and project step two.
3. Open the [student task](http://localhost:3651/?ddstep=2#Glow) in another window. A task stays on its assigned step. Only reachable hosts offer a scannable link.
4. Files saves editable work. Cancel a download and check that leaving still prompts. Confirm only after finding the file. The student can return a separate response PDF for the teacher to import. No automatic collection or remote screen control takes place.
5. Save before leaving or handing over a shared device. A closed or evicted tab can lose unsaved work. Take care of downloaded files.

## Extend the example

Keep the registered `slug` and `key` stable. In `lesson/release.json`, `workKey` identifies saved work and responses. The display day does not schedule publication. Edit `lib/i18n.ts` for prompts and coaching. Preserve task codes or migrate older work. Change `lesson/profile.mjs` for interactions, validation and evidence. Keep imported content out of HTML. Update the drawing, CSS and `app/profile.test.ts` together. Preserve the common guard and classroom tests.

Check `pnpm test`, `pnpm build` and `PORTAL_URL=https://example.invalid pnpm build`. Also test touch, keyboard, screen readers, printing and a real signed-in handoff before release. Keep deployment disabled pending review.

## DD365 012 · 入口與作品檔 / Portal and project files

入口沿用 `/soundtrack-studio`。作品檔及課堂回應沿用 `circuit-bench` 識別碼，試玩版的作品可以繼續使用。

The registered route stays at `/soundtrack-studio`. Projects and classroom responses keep the `circuit-bench` identifier from the preview.

## 保留作品 · Keep work

在「檔案」可選擇保留作品，預設關閉。保留電路設計及實驗記錄。課堂回應請另存。裝置副本只適用於同一瀏覽器。若管理員已為本程式開啟 365 帳戶儲存，使用者可另行確認保留帳戶副本，供同一帳戶跨裝置取回。請勿輸入私人資料。在共用電腦只用作品檔，並保留最新的下載檔案作備份。刪除副本後，已開啟的作品仍在本頁。

In Files, keeping work is off by default. Keeps circuit designs and experiments. Save classroom responses separately. A device copy stays in this browser. Where a portal administrator has enabled storage for this app, the user can confirm an account copy for use on another device. Use project files on shared computers. Keep personal details out of the work and download a backup. Removing a copy leaves the current page open.
