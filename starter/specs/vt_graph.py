# 格式：圖像判讀（力和運動 → 位置和移動）
# 例子數據：靜止起步，0–4 s 加速到 20 m/s，4–10 s 勻速，10–14 s 減速至停。
#   斜率：+5 m/s²（0–4 s）、−5 m/s²（10–14 s）；面積：40 + 120 + 40 = 200 m（梯形 ½(6+14)×20 = 200 ✓）
T = dict(hat='short', robe='#4A7BC8')
VT = dict(x=[0, 14], y=[0, 25], xt=[0, 2, 4, 6, 8, 10, 12, 14], yt=[0, 5, 10, 15, 20, 25], xl='t / s', yl='v / m s⁻¹')
CURVE = [[0, 0], [4, 20], [10, 20], [14, 0]]
GX, GY, GW = 60, 330, 960          # graph box on screen (h = 960*560/760 ≈ 707 → bottom ≈ 1037)

V = dict(slug='vt_graph', title='v-t 圖', src='力和運動', badge='DSE 物理',
         say_map={'v-t': 'V T ', 's-t': 'S T ', 't 軸': 'T 軸'})

V['opening'] = dict(
    bg='linear-gradient(180deg,#CDEBFF 0%,#FFF3C4 100%)',
    cues=[{'id': 'a', 'text': 'v-t 圖點樣一眼睇出加速度同位移？'},
          {'id': 'b', 'text': '其實只要兩招：睇斜率、睇面積，再避開三個陷阱！'},
          {'id': 'c', 'text': '三步，一條片幫你睇明！'}],
    beats=[('a', [
        G(GX, 330, GW, **VT, curves=[{'pts': CURVE}], draw=1.6, to='c-0.15'),
        TX('？', 860, 300, 160, at='a@加速度', to='b', r=12, m=['sway']),
        S('斜率？', 120, 1080, 64, '#E2483D', '#fff', at='b@斜率', to='c-0.15', k='slam', r=-5),
        S('面積？', 420, 1080, 64, '#4A6FD8', '#fff', at='b@面積', to='c-0.15', k='slam', r=4),
        S('陷阱 ×3', 720, 1080, 64, '#2B2140', '#FFD84D', at='b@陷阱', to='c-0.15', k='slam', r=-3),
        A('car', 700, 1060, 300, at='c', keep=True, m=['bob']),
    ])])

V['acts'] = [
 dict(file='slope', tag='睇斜率', short='斜率', label='第一招', bg='linear-gradient(180deg,#DFF5EA 0%,#FFF8E6 100%)', wipe='#2B7A4B',
  cues=[{'id': 'a', 'text': '第一招，睇斜率。v-t 圖嘅斜率，就係加速度。'},
        {'id': 'b', 'text': '例如架車由靜止開始，四秒內加速到每秒二十米：'},
        {'id': 'c', 'text': '加速度等於速度變化除以時間，二十除四，即係每二次方秒五米。'},
        {'id': 'd', 'text': '最後四秒條線向下斜，斜率係負五，即係減速。'}],
  beats=[
   ('a', [G(GX, GY, GW, **VT, curves=[{'pts': CURVE}], draw=1.4),
          S('斜率 ＝ 加速度', 300, 1090, 70, '#3FAE6B', '#fff', at='a@就係', k='slam', r=-3)]),
   ('b', [G(GX, GY, GW, **VT, curves=[{'pts': CURVE}]),
          G(GX, GY, GW, **VT, bare=True, fill=[{'pts': [[0, 0], [4, 0], [4, 20]], 'color': '#3FAE6B', 'op': .35}],
            labels=[{'x': 2.7, 'y': 2.2, 'text': 'Δt = 4 s'}, {'x': 5.4, 'y': 10, 'text': 'Δv = 20 m s⁻¹'}], at='b@四秒'),
          A('car', 40, 1080, 280, at='b', mv=[[640, 0, 'b@加速', 2.2]], m=['bob'])]),
   ('c', [G(GX, GY, GW, **VT, curves=[{'pts': CURVE}]),
          G(GX, GY, GW, **VT, bare=True, fill=[{'pts': [[0, 0], [4, 0], [4, 20]], 'color': '#3FAE6B', 'op': .35}]),
          TEX(r'a=\frac{\Delta v}{\Delta t}=\frac{20-0}{4}=5\ \mathrm{m\,s^{-2}}', 70, 1050, 74, at='c@加速度')]),
   ('d', [G(GX, GY, GW, **VT, curves=[{'pts': CURVE}]),
          G(GX, GY, GW, **VT, bare=True, fill=[{'pts': [[10, 0], [14, 0], [10, 20]], 'color': '#E2483D', 'op': .35}],
            labels=[{'x': 12.4, 'y': 14, 'text': 'a = −5', 'color': '#E2483D'}], at='d@向下斜'),
          S('向下斜 ＝ 減速', 330, 1090, 66, '#E2483D', '#fff', at='d@減速', k='slam', r=3)])],
  card=dict(hd='【睇斜率】', rows=[('v-t 圖斜率：', '＝ <em>加速度 a</em>'), ('向上斜：', 'a 為正（加速）'),
                                  ('向下斜：', 'a 為負（減速）'), ('水平線：', 'a = 0（勻速）')])),

 dict(file='area', tag='睇面積', short='面積', label='第二招', bg='linear-gradient(180deg,#DCE4FF 0%,#FFF8E6 100%)', wipe='#2C4594',
  cues=[{'id': 'a', 'text': '第二招，睇面積。v-t 圖下面嘅面積，就係位移。'},
        {'id': 'b', 'text': '頭四秒係三角形，半乘四乘二十，四十米；中間六秒係長方形，六乘二十，一百二十米；最後又係四十米。'},
        {'id': 'c', 'text': '加埋就係二百米。用梯形公式計都一樣：半乘六加十四，再乘二十。'}],
  beats=[
   ('a', [G(GX, GY, GW, **VT, curves=[{'pts': CURVE}]),
          G(GX, GY, GW, **VT, bare=True, fill=[{'pts': CURVE + [[0, 0]], 'color': '#4A6FD8', 'op': .3}], at='a@面積'),
          S('面積 ＝ 位移', 330, 1090, 70, '#4A6FD8', '#fff', at='a@就係', k='slam', r=-3)]),
   ('b', [G(GX, GY, GW, **VT, curves=[{'pts': CURVE}]),
          G(GX, GY, GW, **VT, bare=True, fill=[{'pts': [[0, 0], [4, 20], [4, 0]], 'color': '#3FAE6B'}], labels=[{'x': 2.9, 'y': 6, 'text': '40 m'}], at='b@三角形'),
          G(GX, GY, GW, **VT, bare=True, fill=[{'pts': [[4, 0], [4, 20], [10, 20], [10, 0]], 'color': '#FFD84D'}], labels=[{'x': 7, 'y': 10, 'text': '120 m'}], at='b@長方形'),
          G(GX, GY, GW, **VT, bare=True, fill=[{'pts': [[10, 0], [10, 20], [14, 0]], 'color': '#FF9C8F'}], labels=[{'x': 11.1, 'y': 6, 'text': '40 m'}], at='b@最後')]),
   ('c', [G(GX, GY, GW, **VT, curves=[{'pts': CURVE}], fill=[{'pts': CURVE + [[0, 0]], 'color': '#4A6FD8', 'op': .3}]),
          TEX(r's=40+120+40=200\ \mathrm{m}', 200, 1050, 66, at='c@二百米'),
          TEX(r'\tfrac{1}{2}(6+14)\times 20=200\ \mathrm{m}', 200, 1200, 56, box=False, fg='#2C4594', at='c@梯形')])],
  card=dict(hd='【睇面積】', rows=[('v-t 圖下面積：', '＝ <em>位移 s</em>'), ('三角形：', '½ × 底 × 高'),
                                  ('梯形：', '½ ×（上底＋下底）× 高'), ('呢題：', '40 + 120 + 40 = <em>200 m</em>')])),

 dict(file='traps', tag='避陷阱', short='陷阱', label='第三招', bg='linear-gradient(180deg,#FFE3D8 0%,#FFF7E0 100%)', wipe='#A3271F',
  cues=[{'id': 'a', 'text': '第三招，避陷阱。第一：v-t 圖斜率係加速度，s-t 圖斜率先係速度，唔好撈亂。'},
        {'id': 'b', 'text': '第二：條線跌落 t 軸下面，即係速度變負，物體向反方向行，面積要當負位移。'},
        {'id': 'c', 'text': '第三：水平線唔代表靜止。喺 v-t 圖入面，佢只係代表勻速。'}],
  beats=[
   ('a', [G(40, 380, 480, x=[0, 6], y=[0, 30], xt=[0, 2, 4, 6], yt=[0, 10, 20, 30], xl='t', yl='s', curves=[{'pts': [[0, 0], [6, 30]], 'color': '#4A6FD8'}]),
          G(560, 380, 480, x=[0, 6], y=[0, 30], xt=[0, 2, 4, 6], yt=[0, 10, 20, 30], xl='t', yl='v', curves=[{'pts': [[0, 0], [6, 30]], 'color': '#3FAE6B'}], at='a@v-t'),
          S('s-t：斜率 ＝ 速度', 40, 780, 50, '#4A6FD8', '#fff', at='a@s-t'),
          S('v-t：斜率 ＝ 加速度', 540, 780, 50, '#3FAE6B', '#fff', at='a@v-t'),
          S('唔好撈亂！', 340, 1000, 72, '#E2483D', '#fff', at='a@撈亂', k='slam', r=-4)]),
   ('b', [G(GX, GY, GW, x=[0, 8], y=[-10, 10], xt=[0, 2, 4, 6, 8], yt=[-10, -5, 0, 5, 10], xl='t / s', yl='v / m s⁻¹',
            curves=[{'pts': [[0, 10], [8, -10]]}], fill=[{'pts': [[0, 0], [0, 10], [4, 0]], 'color': '#3FAE6B'}, {'pts': [[4, 0], [8, -10], [8, 0]], 'color': '#E2483D'}],
            labels=[{'x': 1.3, 'y': 3, 'text': '+20 m'}, {'x': 6.6, 'y': -3, 'text': '−20 m'}]),
          S('t 軸下面 ＝ 反方向', 280, 1060, 60, '#E2483D', '#fff', at='b@反方向', k='slam'),
          S('負面積 ＝ 負位移', 330, 1190, 54, '#FFD84D', at='b@負位移')]),
   ('c', [G(GX, GY, GW, x=[0, 8], y=[0, 25], xt=[0, 2, 4, 6, 8], yt=[0, 10, 20], xl='t / s', yl='v / m s⁻¹', curves=[{'pts': [[0, 20], [8, 20]], 'color': '#F2A600'}]),
          A('car', 40, 1060, 280, mv=[[680, 0, 'c', 3]], m=['bob']),
          S('靜止？', 760, 400, 60, '#2B2140', '#fff', at='c@靜止', r=4), A('cross', 800, 480, 140, at='c@唔代表', k='slam'),
          S('水平線 ＝ 勻速', 330, 1220, 60, '#3FAE6B', '#fff', at='c@勻速', k='slam')])],
  card=dict(hd='【三大陷阱】', rows=[('陷阱一：', 's-t 斜率 ＝ 速度；v-t 斜率 ＝ 加速度'), ('陷阱二：', 't 軸以下 ＝ 反方向，面積計負'),
                                    ('陷阱三：', 'v-t 水平線 ＝ <em>勻速</em>，唔係靜止')])),
]

V['ending'] = dict(
    say=['一，v-t 圖斜率係加速度；', '二，面積係位移；', '三，分清 s-t 同 v-t，t 軸以下係反方向。'],
    rows=[('斜率 ＝ <em>加速度</em>', 'a = Δv ÷ Δt，向下斜即減速'),
          ('面積 ＝ <em>位移</em>', '40 m + 120 m + 40 m = 200 m'),
          ('避陷阱：<em>s-t ≠ v-t</em>', 't 軸以下 ＝ 反方向；水平線 ＝ 勻速')],
    els=[A('car', 40, 1560, 340, m=['bob']),
         G(700, 1470, 320, **VT, curves=[{'pts': CURVE}])])
