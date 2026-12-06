import type { Lesson, TopicId } from "../types";

const r = String.raw;

export const LESSONS: Lesson[] = [
  {
    topic: "ks-ham",
    title: "Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số",
    short: "Đơn điệu, cực trị, GTLN–GTNN, tiệm cận, khảo sát và vẽ đồ thị.",
    summary: [
      r`Đạo hàm cho biết **tốc độ biến thiên** của hàm số: dấu của $f'(x)$ quyết định tính đồng biến, nghịch biến.`,
      r`Cực trị xuất hiện tại các điểm mà $f'$ **đổi dấu**; GTLN, GTNN trên đoạn $[a;b]$ tìm trong số các điểm tới hạn và hai đầu mút.`,
      r`Tiệm cận mô tả hành vi của đồ thị ở vô cực hoặc gần điểm gián đoạn.`,
      r`Sơ đồ khảo sát: TXĐ → đạo hàm → bảng biến thiên → giới hạn, tiệm cận → điểm đặc biệt → vẽ đồ thị.`,
    ],
    definitions: [
      { term: "Hàm số đồng biến", text: r`Hàm $f$ đồng biến trên $K$ nếu $\forall x_1<x_2$ trong $K$: $f(x_1)<f(x_2)$. Nếu $f'(x)\ge0$ trên $K$ (dấu "=" xảy ra tại hữu hạn điểm) thì $f$ đồng biến trên $K$.` },
      { term: "Điểm cực trị", text: r`$x_0$ là điểm cực đại (cực tiểu) nếu tồn tại khoảng $(a;b)\ni x_0$ sao cho $f(x)<f(x_0)$ ($f(x)>f(x_0)$) với mọi $x\ne x_0$ trong khoảng đó.` },
      { term: "GTLN, GTNN", text: r`$M=\max_{[a;b]}f$ nếu $f(x)\le M\ \forall x$ và tồn tại $x_0$ để $f(x_0)=M$. Tương tự cho GTNN.` },
      { term: "Tiệm cận ngang", text: r`Đường thẳng $y=y_0$ là TCN nếu $\lim_{x\to+\infty}f(x)=y_0$ hoặc $\lim_{x\to-\infty}f(x)=y_0$.` },
      { term: "Tiệm cận đứng", text: r`Đường thẳng $x=x_0$ là TCĐ nếu ít nhất một trong các giới hạn một phía của $f(x)$ tại $x_0$ bằng $\pm\infty$.` },
      { term: "Tiệm cận xiên", text: r`Đường thẳng $y=ax+b$ ($a\ne0$) là TCX nếu $\lim_{x\to+\infty}[f(x)-(ax+b)]=0$ hoặc $\lim_{x\to-\infty}[f(x)-(ax+b)]=0$.` },
    ],
    formulas: [
      { name: "Điều kiện đơn điệu", latex: r`f'(x)>0\ \forall x\in K\Rightarrow f\text{ đồng biến};\quad f'(x)<0\Rightarrow f\text{ nghịch biến}` },
      { name: "Quy tắc tìm cực trị", latex: r`f'(x_0)=0\ \text{và}\ f'\ \text{đổi dấu qua}\ x_0` },
      { name: "Điều kiện đủ (đạo hàm cấp hai)", latex: r`f'(x_0)=0,\ f''(x_0)<0\Rightarrow\text{cực đại};\ f''(x_0)>0\Rightarrow\text{cực tiểu}` },
      { name: "Hàm bậc ba $y=ax^3+bx^2+cx+d$", latex: r`y'=3ax^2+2bx+c` },
      { name: "Hàm phân thức $y=\\frac{ax+b}{cx+d}$", latex: r`TCĐ:\ x=-\frac dc;\quad TCN:\ y=\frac ac\quad(c\ne0,\ ad-bc\ne0)` },
      { name: "Tiệm cận đứng (tổng quát)", latex: r`x=x_0\text{ là TCĐ}\Leftrightarrow \lim_{x\to x_0^+}f(x)=\pm\infty\ \text{hoặc}\ \lim_{x\to x_0^-}f(x)=\pm\infty` },
      { name: "Tiệm cận ngang (tổng quát)", latex: r`y=y_0\text{ là TCN}\Leftrightarrow \lim_{x\to+\infty}f(x)=y_0\ \text{hoặc}\ \lim_{x\to-\infty}f(x)=y_0` },
      { name: "Tiệm cận xiên", latex: r`y=ax+b\ (a\ne0):\quad a=\lim_{x\to\pm\infty}\frac{f(x)}{x},\quad b=\lim_{x\to\pm\infty}\big[f(x)-ax\big]` },
    ],
    mindmap: {
      root: "Khảo sát hàm số",
      branches: [
        {
          label: "Tính đơn điệu",
          children: [
            r`Tìm TXĐ $D$, tính $f'(x)$`,
            r`$f'(x)\ge 0$ trên $K \Rightarrow$ đồng biến`,
            r`$f'(x)\le 0$ trên $K \Rightarrow$ nghịch biến`,
            r`Không dùng dấu $\cup$ khi kết luận`,
          ],
        },
        {
          label: "Cực trị",
          children: [
            r`$f'(x_0)=0$ và $f'$ đổi dấu qua $x_0$`,
            r`$f''(x_0)<0 \Rightarrow$ CĐ; $f''(x_0)>0 \Rightarrow$ CT`,
            r`Phân biệt điểm $x_0$ và giá trị $y(x_0)$`,
          ],
        },
        {
          label: "GTLN – GTNN",
          children: [
            r`Trên $[a;b]$: so sánh $f(a), f(b), f(x_i)$`,
            r`Trên khoảng: lập bảng biến thiên`,
            r`Bài toán tối ưu doanh thu, diện tích`,
          ],
        },
        {
          label: "Tiệm cận",
          children: [
            r`TCĐ $x=x_0$: $\lim_{x\to x_0^\pm}f(x)=\pm\infty$`,
            r`TCN $y=y_0$: $\lim_{x\to\pm\infty}f(x)=y_0$`,
            r`TCX $y=ax+b$ ($a=\lim\frac{f(x)}{x}\neq0$)`,
          ],
        },
        {
          label: "Đồ thị & Tương giao",
          children: [
            r`Giao $Ox, Oy$ & điểm đặc biệt`,
            r`Tâm đối xứng (bậc 3, phân thức)`,
            r`Số nghiệm $f(x)=m$ qua đồ thị`,
          ],
        },
      ],
    },
    types: [
      {
        name: "Xét tính đơn điệu",
        method: [r`Tìm TXĐ, tính $f'(x)$.`, r`Giải $f'(x)=0$, lập bảng xét dấu.`, r`Kết luận các khoảng đồng biến/nghịch biến.`],
        exampleProblem: r`Tìm các khoảng đồng biến của $y=x^3-3x+1$.`,
        exampleSolution: [r`$y'=3x^2-3=3(x-1)(x+1)$.`, r`$y'>0\Leftrightarrow x<-1$ hoặc $x>1$.`, r`Kết luận: đồng biến trên $(-\infty;-1)$ và $(1;+\infty)$, nghịch biến trên $(-1;1)$.`],
      },
      {
        name: "Tìm cực trị",
        method: [r`Tính $y'$, giải $y'=0$.`, r`Lập bảng biến thiên, xét dấu đổi của $y'$.`, r`Phân biệt: điểm cực trị $x_0$ và giá trị cực trị $y(x_0)$.`],
        exampleProblem: r`Tìm cực trị của $y=x^3-3x^2+2$.`,
        exampleSolution: [r`$y'=3x^2-6x=3x(x-2)$; $y'=0\Leftrightarrow x=0$ hoặc $x=2$.`, r`$y'$: $+$ trên $(-\infty;0)$, $-$ trên $(0;2)$, $+$ trên $(2;+\infty)$.`, r`Cực đại tại $x=0$ với $y_{CĐ}=2$; cực tiểu tại $x=2$ với $y_{CT}=-2$.`],
      },
      {
        name: "GTLN, GTNN trên đoạn",
        method: [r`Tính $f'$, tìm các nghiệm thuộc $[a;b]$.`, r`Tính $f$ tại các nghiệm đó và tại $a$, $b$.`, r`So sánh và kết luận.`],
        exampleProblem: r`Tìm GTLN, GTNN của $y=x^3-3x+1$ trên $[0;2]$.`,
        exampleSolution: [r`$y'=0\Rightarrow x=1$ (nhận $x=-1\notin[0;2]$ bị loại).`, r`$y(0)=1$, $y(1)=-1$, $y(2)=3$.`, r`$\max=3$ tại $x=2$; $\min=-1$ tại $x=1$.`],
      },
      {
        name: "Tìm tiệm cận",
        method: [r`TCN: tính $\lim_{x\to\pm\infty}f(x)$.`, r`TCĐ: tìm $x_0$ làm mẫu $=0$, **rút gọn** nhân tử chung rồi kiểm tra giới hạn.`],
        exampleProblem: r`Tìm tiệm cận của $y=\dfrac{2x+1}{x-1}$.`,
        exampleSolution: [r`$\lim_{x\to\pm\infty}y=2\Rightarrow$ TCN: $y=2$.`, r`$\lim_{x\to1^+}y=+\infty\Rightarrow$ TCĐ: $x=1$.`],
      },
      {
        name: "Bài toán tối ưu thực tế",
        method: [r`Đặt biến, biểu diễn đại lượng cần tối ưu thành hàm một biến.`, r`Tìm điều kiện (miền xác định) của biến.`, r`Khảo sát hàm trên miền đó, đối chiếu ý nghĩa thực tế.`],
        exampleProblem: r`Tổng hai số dương là $10$. Tìm giá trị lớn nhất của tích hai số đó.`,
        exampleSolution: [r`Gọi số thứ nhất là $x\in(0;10)$, số kia $10-x$. $P(x)=x(10-x)=10x-x^2$.`, r`$P'(x)=10-2x=0\Rightarrow x=5$; $P'$ đổi dấu $+\to-$.`, r`$P_{\max}=P(5)=25$.`],
      },
    ],
    mistakes: [
      r`Quên tìm tập xác định, kết luận khoảng đơn điệu qua điểm không xác định.`,
      r`Nhầm điểm cực trị $x_0$ với giá trị cực trị $y(x_0)$.`,
      r`Khi tìm GTLN, GTNN trên đoạn quên tính giá trị tại đầu mút.`,
      r`Kết luận TCĐ khi chưa rút gọn nhân tử chung (như $\dfrac{x+1}{x^2-1}$ tại $x=-1$).`,
      r`Cho rằng $f'(x_0)=0$ là đủ để có cực trị (ví dụ $y=x^3$ tại $x=0$ không có cực trị).`,
    ],
    tips: [
      r`Hàm bậc ba: $y'=0$ có hai nghiệm phân biệt $\Leftrightarrow$ hàm có 2 cực trị.`,
      r`Trên khoảng, chỉ cần bảng biến thiên; trên đoạn, dùng so sánh giá trị tại các điểm.`,
      r`Phân thức bậc nhất/bậc nhất không có cực trị, luôn đơn điệu trên từng khoảng xác định.`,
    ],
  },
  {
    topic: "oxyz-vecto",
    title: "Vectơ và hệ tọa độ trong không gian",
    short: "Tọa độ vectơ, điểm, tích vô hướng, góc, độ dài.",
    summary: [
      r`Hệ tọa độ $Oxyz$ có ba trục đôi một vuông góc với các vectơ đơn vị $\vec i,\vec j,\vec k$.`,
      r`Mỗi vectơ $\vec a=x\vec i+y\vec j+z\vec k$ có tọa độ $(x;y;z)$; các phép toán thực hiện theo từng thành phần.`,
      r`Tích vô hướng cho phép tính độ dài, góc và chứng minh vuông góc.`,
    ],
    definitions: [
      { term: "Tọa độ của vectơ", text: r`$\vec a=(x;y;z)\Leftrightarrow\vec a=x\vec i+y\vec j+z\vec k$.` },
      { term: "Tọa độ của điểm", text: r`$M(x;y;z)\Leftrightarrow\overrightarrow{OM}=(x;y;z)$.` },
      { term: "Tích vô hướng", text: r`$\vec a\cdot\vec b=|\vec a||\vec b|\cos(\vec a,\vec b)$; trong tọa độ: $x_1x_2+y_1y_2+z_1z_2$.` },
    ],
    formulas: [
      { name: "Tọa độ vectơ $\\overrightarrow{AB}$", latex: r`\overrightarrow{AB}=(x_B-x_A;\ y_B-y_A;\ z_B-z_A)` },
      { name: "Tổng, hiệu, nhân số", latex: r`\vec a\pm\vec b=(x_1\pm x_2;\,y_1\pm y_2;\,z_1\pm z_2);\ k\vec a=(kx_1;ky_1;kz_1)` },
      { name: "Độ dài", latex: r`|\vec a|=\sqrt{x^2+y^2+z^2};\quad AB=\sqrt{(x_B-x_A)^2+(y_B-y_A)^2+(z_B-z_A)^2}` },
      { name: "Góc giữa hai vectơ", latex: r`\cos(\vec a,\vec b)=\frac{x_1x_2+y_1y_2+z_1z_2}{\sqrt{x_1^2+y_1^2+z_1^2}\sqrt{x_2^2+y_2^2+z_2^2}}` },
      { name: "Trung điểm, trọng tâm", latex: r`M=\left(\tfrac{x_A+x_B}{2};\tfrac{y_A+y_B}{2};\tfrac{z_A+z_B}{2}\right);\ G=\left(\tfrac{x_A+x_B+x_C}{3};\tfrac{y_A+y_B+y_C}{3};\tfrac{z_A+z_B+z_C}{3}\right)` },
    ],
    mindmap: {
      root: "Vectơ & Tọa độ Oxyz",
      branches: [
        {
          label: "Tọa độ điểm & Vectơ",
          children: [
            r`$\overrightarrow{AB}=(x_B-x_A;y_B-y_A;z_B-z_A)$`,
            r`Trung điểm $M=\frac{A+B}{2}$`,
            r`Trọng tâm $G=\frac{A+B+C}{3}$`,
            r`Chiếu lên $(Oxy)$ cho $z=0$`,
          ],
        },
        {
          label: "Phép toán & Độ dài",
          children: [
            r`$\vec a\pm\vec b=(x_1\pm x_2;y_1\pm y_2;z_1\pm z_2)$`,
            r`$|\vec a|=\sqrt{x^2+y^2+z^2}$`,
            r`Hình bình hành: $\overrightarrow{AB}=\overrightarrow{DC}$`,
          ],
        },
        {
          label: "Tích vô hướng",
          children: [
            r`$\vec a\cdot\vec b=x_1x_2+y_1y_2+z_1z_2$`,
            r`Vuông góc $\Leftrightarrow \vec a\cdot\vec b=0$`,
            r`$\cos(\vec a,\vec b)=\frac{\vec a\cdot\vec b}{|\vec a||\vec b|}$`,
          ],
        },
        {
          label: "Tích có hướng & Hình khối",
          children: [
            r`$[\vec a,\vec b]=(a_2b_3-a_3b_2;\dots)$`,
            r`$S_{\triangle ABC}=\frac12|[\overrightarrow{AB},\overrightarrow{AC}]|$`,
            r`$V_{ABCD}=\frac16|[\overrightarrow{AB},\overrightarrow{AC}]\cdot\overrightarrow{AD}|$`,
          ],
        },
      ],
    },
    types: [
      {
        name: "Tìm tọa độ vectơ, điểm",
        method: [r`Dùng $\overrightarrow{AB}=B-A$.`, r`Trung điểm, trọng tâm: trung bình cộng tọa độ.`],
        exampleProblem: r`Cho $A(1;2;3)$, $B(3;0;-1)$. Tìm trung điểm $M$ của $AB$.`,
        exampleSolution: [r`$M=\left(\dfrac{1+3}{2};\dfrac{2+0}{2};\dfrac{3-1}{2}\right)=(2;1;1)$.`],
      },
      {
        name: "Độ dài và góc",
        method: [r`Tính các vectơ liên quan.`, r`Dùng công thức độ dài và $\cos$ góc.`],
        exampleProblem: r`Tính góc giữa $\vec a=(1;1;0)$ và $\vec b=(0;1;1)$.`,
        exampleSolution: [r`$\vec a\cdot\vec b=1$, $|\vec a|=|\vec b|=\sqrt2$.`, r`$\cos\varphi=\dfrac12\Rightarrow\varphi=60^\circ$.`],
      },
      {
        name: "Chứng minh vuông góc, tính chất tam giác",
        method: [r`$\vec a\perp\vec b\Leftrightarrow\vec a\cdot\vec b=0$.`, r`Kiểm tra tích vô hướng các cặp cạnh.`],
        exampleProblem: r`Cho $A(1;0;0),B(0;2;0),C(0;0;3)$. Tam giác $ABC$ có vuông tại $A$ không?`,
        exampleSolution: [r`$\overrightarrow{AB}=(-1;2;0)$, $\overrightarrow{AC}=(-1;0;3)$.`, r`$\overrightarrow{AB}\cdot\overrightarrow{AC}=1\neq0$ nên không vuông tại $A$.`],
      },
    ],
    mistakes: [
      r`Tính $\overrightarrow{AB}$ theo thứ tự ngược ($A-B$ thay vì $B-A$).`,
      r`Nhầm tích vô hướng (là một số) với một vectơ.`,
      r`Quên căn bậc hai khi tính độ dài; quên chia cho tích độ dài khi tính $\cos$.`,
    ],
    tips: [
      r`Điểm $M$ thuộc trục $Ox$ thì có dạng $(t;0;0)$; thuộc mặt $Oxy$ thì $z=0$.`,
      r`Hai vectơ cùng phương $\Leftrightarrow$ các tọa độ tương ứng tỉ lệ (nhân với cùng một số).`,
    ],
  },
  {
    topic: "so-dac-trung",
    title: "Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm",
    short: "Khoảng biến thiên, khoảng tứ phân vị, phương sai, độ lệch chuẩn.",
    summary: [
      r`Với mẫu ghép nhóm, ta dùng **giá trị đại diện** (trung điểm) của mỗi nhóm để tính toán gần đúng.`,
      r`Các số đặc trưng: khoảng biến thiên $R$, khoảng tứ phân vị $\Delta_Q$, phương sai $s^2$, độ lệch chuẩn $s$.`,
      r`Giá trị càng lớn thì mẫu càng phân tán. Khoảng tứ phân vị ít bị ảnh hưởng bởi giá trị ngoại lai hơn khoảng biến thiên.`,
    ],
    definitions: [
      { term: "Khoảng biến thiên", text: r`$R=a_{m+1}-a_1$: hiệu giữa đầu mút phải của nhóm cuối và đầu mút trái của nhóm đầu.` },
      { term: "Khoảng tứ phân vị", text: r`$\Delta_Q=Q_3-Q_1$.` },
      { term: "Phương sai, độ lệch chuẩn", text: r`$s^2=\dfrac{1}{n}\sum n_i(x_i-\bar x)^2$, $s=\sqrt{s^2}$ với $x_i$ là giá trị đại diện.` },
    ],
    formulas: [
      { name: "Số trung bình", latex: r`\bar x=\frac{n_1x_1+n_2x_2+\dots+n_kx_k}{n}` },
      { name: "Tứ phân vị $Q_1$", latex: r`Q_1=u_m+\frac{\frac n4-C}{n_m}(u_{m+1}-u_m)` },
      { name: "Tứ phân vị $Q_3$", latex: r`Q_3=u_j+\frac{\frac{3n}{4}-C}{n_j}(u_{j+1}-u_j)` },
      { name: "Phương sai", latex: r`s^2=\frac{n_1x_1^2+\dots+n_kx_k^2}{n}-\bar x^2` },
      { name: "Độ lệch chuẩn", latex: r`s=\sqrt{s^2}` },
    ],
    mindmap: {
      root: "Số đặc trưng ghép nhóm",
      branches: [
        {
          label: "Bảng tần số ghép nhóm",
          children: [
            r`Giá trị đại diện $c_i=\frac{u_i+u_{i+1}}{2}$`,
            r`Tần số tích lũy $C_i$`,
            r`Số trung bình $\bar x=\frac{1}{n}\sum n_ic_i$`,
          ],
        },
        {
          label: "Biến thiên & Tứ phân vị",
          children: [
            r`Khoảng biến thiên $R=u_{k+1}-u_1$`,
            r`$Q_1$: nhóm đầu có $C_m\ge\frac{n}{4}$`,
            r`$Q_3$: nhóm đầu có $C_p\ge\frac{3n}{4}$`,
            r`$\Delta_Q=Q_3-Q_1$ (ít bị ngoại lệ)`,
          ],
        },
        {
          label: "Phương sai & Độ lệch chuẩn",
          children: [
            r`$s^2=\frac{1}{n}\sum n_ic_i^2-\bar x^2$`,
            r`Độ lệch chuẩn $s=\sqrt{s^2}$`,
            r`Cộng thêm $k \Rightarrow s^2$ không đổi`,
          ],
        },
        {
          label: "So sánh & Ngoại lệ",
          children: [
            r`$s$ càng nhỏ $\Rightarrow$ càng đồng đều`,
            r`Ngoại lệ: $<Q_1-1{,}5\Delta_Q$ hoặc $>Q_3+1{,}5\Delta_Q$`,
          ],
        },
      ],
    },
    types: [
      {
        name: "Tính tứ phân vị và khoảng tứ phân vị",
        method: [r`Lập bảng tần số tích lũy.`, r`Xác định nhóm chứa $\frac n4$ và $\frac{3n}{4}$.`, r`Áp dụng công thức, $\Delta_Q=Q_3-Q_1$.`],
        exampleProblem: r`Mẫu: $[0;10)$: 5; $[10;20)$: 10; $[20;30)$: 15; $[30;40)$: 10. Tính $\Delta_Q$.`,
        exampleSolution: [r`$n=40$, tích lũy: 5; 15; 30; 40.`, r`$Q_1=10+\dfrac{10-5}{10}\cdot10=15$.`, r`$Q_3=20+\dfrac{30-15}{15}\cdot10=30$. $\Delta_Q=15$.`],
      },
      {
        name: "Tính số trung bình, phương sai, độ lệch chuẩn",
        method: [r`Lấy giá trị đại diện (trung điểm).`, r`Tính $\bar x$, rồi $s^2$ theo công thức rút gọn.`],
        exampleProblem: r`Với mẫu trên, tính $\bar x$ và $s^2$.`,
        exampleSolution: [r`$\bar x=\dfrac{5\cdot5+10\cdot15+15\cdot25+10\cdot35}{40}=22{,}5$.`, r`$s^2=\dfrac{24000}{40}-22{,}5^2=93{,}75$; $s\approx9{,}68$.`],
      },
      {
        name: "So sánh mức độ phân tán hai mẫu",
        method: [r`Chỉ so sánh trực tiếp khi cùng đơn vị đo và số trung bình cùng cỡ.`, r`Mẫu nào có $s$ (hoặc $\Delta_Q$) lớn hơn thì phân tán hơn.`],
        exampleProblem: r`Mẫu 1 có $s_1=3$, mẫu 2 có $s_2=5$ (cùng đơn vị). Mẫu nào đồng đều hơn?`,
        exampleSolution: [r`$s_1<s_2$ nên mẫu 1 ít phân tán, đồng đều hơn.`],
      },
    ],
    mistakes: [
      r`Dùng đầu mút nhóm thay cho giá trị đại diện.`,
      r`Quên trừ $\bar x^2$ trong công thức phương sai rút gọn.`,
      r`Nhầm nhóm chứa $Q_1$, $Q_3$ do dùng sai tần số tích lũy.`,
      r`Quên rằng kết quả của mẫu ghép nhóm chỉ mang tính **gần đúng**.`,
    ],
    tips: [
      r`Luôn lập cột tần số tích lũy trước khi tìm tứ phân vị.`,
      r`Kiểm tra: $Q_1<Q_2<Q_3$ và nằm trong khoảng giá trị của mẫu.`,
    ],
  },
  {
    topic: "nguyen-ham-tp",
    title: "Nguyên hàm và tích phân",
    short: "Nguyên hàm cơ bản, tích phân, đổi biến, từng phần, diện tích, thể tích.",
    summary: [
      r`Nguyên hàm là phép toán ngược của đạo hàm: $F'(x)=f(x)$.`,
      r`Tích phân xác định bằng công thức Newton–Leibniz: $\int_a^bf\,dx=F(b)-F(a)$.`,
      r`Ứng dụng: diện tích hình phẳng, thể tích khối tròn xoay, quãng đường từ vận tốc.`,
    ],
    definitions: [
      { term: "Nguyên hàm", text: r`$F$ là nguyên hàm của $f$ trên $K$ nếu $F'(x)=f(x)\ \forall x\in K$. Mọi nguyên hàm có dạng $F(x)+C$.` },
      { term: "Tích phân", text: r`$\displaystyle\int_a^bf(x)dx=F(b)-F(a)$, với $F$ là một nguyên hàm của $f$ trên $[a;b]$.` },
    ],
    formulas: [
      { name: "Lũy thừa", latex: r`\int x^\alpha dx=\frac{x^{\alpha+1}}{\alpha+1}+C\ (\alpha\ne-1)` },
      { name: "Hàm $1/x$", latex: r`\int\frac1x dx=\ln|x|+C` },
      { name: "Hàm mũ", latex: r`\int e^xdx=e^x+C;\quad\int a^xdx=\frac{a^x}{\ln a}+C` },
      { name: "Lượng giác", latex: r`\int\cos x\,dx=\sin x+C;\quad\int\sin x\,dx=-\cos x+C` },
      { name: "Newton–Leibniz", latex: r`\int_a^bf(x)dx=F(b)-F(a)` },
      { name: "Từng phần", latex: r`\int u\,dv=uv-\int v\,du` },
      { name: "Diện tích hình phẳng", latex: r`S=\int_a^b|f(x)-g(x)|dx` },
      { name: "Thể tích khối tròn xoay (quay quanh $Ox$)", latex: r`V=\pi\int_a^b[f(x)]^2dx` },
    ],
    mindmap: {
      root: "Nguyên hàm – Tích phân",
      branches: [
        {
          label: "Nguyên hàm cơ bản",
          children: [
            r`$\int x^\alpha dx=\frac{x^{\alpha+1}}{\alpha+1}+C$ ($\alpha\neq-1$)`,
            r`$\int\frac{1}{x}dx=\ln|x|+C$`,
            r`$\int e^{ax}dx=\frac{1}{a}e^{ax}+C$`,
            r`$\int\cos x\,dx=\sin x+C$; $\int\sin x\,dx=-\cos x+C$`,
          ],
        },
        {
          label: "Phương pháp tính",
          children: [
            r`Đổi biến: đặt $u=u(x)\Rightarrow du=u'(x)dx$`,
            r`Từng phần: $\int u\,dv=uv-\int v\,du$`,
            r`Kiểm tra lại: $F'(x)=f(x)$`,
          ],
        },
        {
          label: "Tích phân xác định",
          children: [
            r`Newton–Leibniz: $\int_a^b f(x)dx=F(b)-F(a)$`,
            r`Đổi biến nhớ đổi cận $a\to u(a)$`,
            r`Tách cận: $\int_a^c+\int_c^b=\int_a^b$`,
          ],
        },
        {
          label: "Ứng dụng thực tiễn",
          children: [
            r`Diện tích: $S=\int_a^b|f(x)-g(x)|dx$`,
            r`Tròn xoay $Ox$: $V=\pi\int_a^b[f(x)]^2dx$`,
            r`Thiết diện: $V=\int_a^b S(x)dx$`,
            r`Quãng đường: $s=\int_{t_1}^{t_2}|v(t)|dt$`,
          ],
        },
      ],
    },
    types: [
      {
        name: "Nguyên hàm cơ bản",
        method: [r`Biến đổi về tổng các hàm trong bảng nguyên hàm.`, r`Kiểm tra lại bằng cách đạo hàm kết quả.`],
        exampleProblem: r`Tìm $\int(3x^2+2)dx$.`,
        exampleSolution: [r`$=x^3+2x+C$.`],
      },
      {
        name: "Tích phân bằng công thức Newton–Leibniz",
        method: [r`Tìm nguyên hàm $F$.`, r`Tính $F(b)-F(a)$.`],
        exampleProblem: r`Tính $\int_0^1(2x+1)dx$.`,
        exampleSolution: [r`$[x^2+x]_0^1=2$.`],
      },
      {
        name: "Từng phần",
        method: [r`Chọn $u$ sao cho $u'$ đơn giản hơn (ưu tiên: Log – Đa thức – Lượng giác – Mũ).`, r`Áp dụng $uv-\int v\,du$.`],
        exampleProblem: r`Tìm $\int xe^xdx$.`,
        exampleSolution: [r`$u=x$, $dv=e^xdx$ $\Rightarrow du=dx$, $v=e^x$.`, r`$=xe^x-e^x+C=(x-1)e^x+C$.`],
      },
      {
        name: "Diện tích hình phẳng",
        method: [r`Giải phương trình hoành độ giao điểm để tìm cận.`, r`Xác định đồ thị nằm trên, tính $\int|f-g|$.`],
        exampleProblem: r`Diện tích giới hạn bởi $y=x^2$ và $y=x$.`,
        exampleSolution: [r`Cận $0$ và $1$; $S=\int_0^1(x-x^2)dx=\dfrac16$.`],
      },
      {
        name: "Thể tích khối tròn xoay",
        method: [r`Xác định hàm, cận.`, r`Áp dụng $V=\pi\int[f(x)]^2dx$.`],
        exampleProblem: r`Quay $y=\sqrt x$ ($0\le x\le4$) quanh $Ox$.`,
        exampleSolution: [r`$V=\pi\int_0^4x\,dx=8\pi$.`],
      },
    ],
    mistakes: [
      r`Quên hằng số $C$ khi tìm nguyên hàm (không áp dụng với tích phân xác định).`,
      r`Nhầm dấu $\int\sin x\,dx=-\cos x+C$.`,
      r`Đổi biến nhưng quên đổi cận.`,
      r`Tính diện tích mà không xét dấu hiệu $f-g$ (quên giá trị tuyệt đối).`,
      r`Quên bình phương $f(x)$ khi tính thể tích khối tròn xoay.`,
    ],
    tips: [
      r`Đạo hàm lại kết quả để kiểm tra nguyên hàm.`,
      r`Hàm lẻ trên $[-a;a]$: tích phân bằng $0$.`,
    ],
  },
  {
    topic: "oxyz-pt",
    title: "Phương trình mặt phẳng, đường thẳng và mặt cầu trong không gian",
    short: "Phương trình mặt phẳng, đường thẳng, mặt cầu và các bài toán vị trí tương đối.",
    summary: [
      r`Mặt phẳng được xác định bởi một điểm và một vectơ pháp tuyến (VTPT).`,
      r`Đường thẳng được xác định bởi một điểm và một vectơ chỉ phương (VTCP).`,
      r`Mặt cầu được xác định bởi tâm và bán kính.`,
    ],
    definitions: [
      { term: "Vectơ pháp tuyến", text: r`$\vec n\ne\vec0$ có giá vuông góc với mặt phẳng.` },
      { term: "Vectơ chỉ phương", text: r`$\vec u\ne\vec0$ có giá song song hoặc trùng với đường thẳng.` },
    ],
    formulas: [
      { name: "Phương trình mặt phẳng", latex: r`A(x-x_0)+B(y-y_0)+C(z-z_0)=0\ \Leftrightarrow\ Ax+By+Cz+D=0` },
      { name: "Đường thẳng (tham số)", latex: r`\begin{cases}x=x_0+at\\y=y_0+bt\\z=z_0+ct\end{cases}\quad\vec u=(a;b;c)` },
      { name: "Mặt cầu (dạng chính tắc)", latex: r`(x-a)^2+(y-b)^2+(z-c)^2=R^2` },
      { name: "Mặt cầu (dạng khai triển)", latex: r`x^2+y^2+z^2-2ax-2by-2cz+d=0,\ R=\sqrt{a^2+b^2+c^2-d}` },
      { name: "Khoảng cách điểm – mặt phẳng", latex: r`d(M,(P))=\frac{|Ax_0+By_0+Cz_0+D|}{\sqrt{A^2+B^2+C^2}}` },
    ],
    mindmap: {
      root: "Phương trình trong Oxyz",
      branches: [
        {
          label: "Mặt phẳng (P)",
          children: [
            r`$Ax+By+Cz+D=0$, VTPT $\vec n=(A;B;C)$`,
            r`Đoạn chắn: $\frac{x}{a}+\frac{y}{b}+\frac{z}{c}=1$`,
            r`$d(M,(P))=\frac{|Ax_0+By_0+Cz_0+D|}{\sqrt{A^2+B^2+C^2}}$`,
          ],
        },
        {
          label: "Đường thẳng d",
          children: [
            r`Tham số: $x=x_0+at,\ y=y_0+bt,\ z=z_0+ct$`,
            r`Chính tắc: $\frac{x-x_0}{a}=\frac{y-y_0}{b}=\frac{z-z_0}{c}$`,
            r`Góc $(d,(P))$: $\sin\varphi=\frac{|\vec u_d\cdot\vec n_P|}{|\vec u_d||\vec n_P|}$`,
          ],
        },
        {
          label: "Mặt cầu (S)",
          children: [
            r`$(x-a)^2+(y-b)^2+(z-c)^2=R^2$`,
            r`$R=\sqrt{a^2+b^2+c^2-d}$`,
            r`Tiếp xúc $(P)$: $R=d(I,(P))$`,
            r`Cắt $(P)$ theo đường tròn: $r=\sqrt{R^2-d^2}$`,
          ],
        },
        {
          label: "Vị trí & Hình chiếu",
          children: [
            r`Giao $d\cap(P)$: thế tham số vào $(P)$`,
            r`Hình chiếu & đối xứng qua $(P)$`,
            r`Khoảng cách 2 mặt phẳng song song`,
          ],
        },
      ],
    },
    types: [
      {
        name: "Viết phương trình mặt phẳng",
        method: [r`Xác định điểm đi qua và VTPT.`, r`VTPT có thể là tích có hướng của hai vectơ không cùng phương nằm trong mặt phẳng (nếu được dạy).`],
        exampleProblem: r`Mặt phẳng qua $A(1;2;3)$, VTPT $(1;-2;1)$.`,
        exampleSolution: [r`$(x-1)-2(y-2)+(z-3)=0\Leftrightarrow x-2y+z=0$.`],
      },
      {
        name: "Khoảng cách từ điểm đến mặt phẳng",
        method: [r`Đưa mặt phẳng về dạng tổng quát, áp dụng công thức.`],
        exampleProblem: r`$d(M(1;2;3),\ 2x+2y-z+3=0)$.`,
        exampleSolution: [r`$\dfrac{|2+4-3+3|}{3}=2$.`],
      },
      {
        name: "Mặt cầu tiếp xúc mặt phẳng",
        method: [r`Bán kính $R=d(I,(P))$.`, r`Viết phương trình theo tâm và $R$.`],
        exampleProblem: r`Mặt cầu tâm $I(1;2;3)$ tiếp xúc $(P):2x+2y-z+3=0$.`,
        exampleSolution: [r`$R=2$, $(S):(x-1)^2+(y-2)^2+(z-3)^2=4$.`],
      },
      {
        name: "Giao điểm đường thẳng và mặt phẳng",
        method: [r`Thay tham số của đường thẳng vào phương trình mặt phẳng.`, r`Giải $t$, suy ra tọa độ giao điểm.`],
        exampleProblem: r`$d:(t;1+t;2-t)$ và $x+y+z-6=0$.`,
        exampleSolution: [r`$t-3=0\Rightarrow t=3$; giao điểm $(3;4;-1)$.`],
      },
    ],
    mistakes: [
      r`Nhầm VTPT với tọa độ một điểm thuộc mặt phẳng.`,
      r`Nhầm tọa độ điểm đi qua với VTCP của đường thẳng.`,
      r`Dùng $R=\sqrt{a^2+b^2+c^2+d}$ (sai dấu của $d$).`,
      r`Quên giá trị tuyệt đối trong công thức khoảng cách.`,
    ],
    tips: [
      r`Luôn thay tọa độ điểm đã cho vào phương trình vừa tìm để kiểm tra.`,
      r`Đường thẳng song song mặt phẳng $\Leftrightarrow\vec u\cdot\vec n=0$ và điểm của đường thẳng không thuộc mặt phẳng.`,
    ],
  },
  {
    topic: "xs-dk",
    title: "Xác suất có điều kiện",
    short: "Xác suất có điều kiện, công thức nhân, xác suất toàn phần, Bayes.",
    summary: [
      r`$P(A|B)$ là xác suất xảy ra $A$ khi biết $B$ đã xảy ra: không gian mẫu "thu hẹp" về $B$.`,
      r`Dùng công thức nhân, công thức xác suất toàn phần và công thức Bayes để cập nhật xác suất theo thông tin mới.`,
    ],
    definitions: [
      { term: "Xác suất có điều kiện", text: r`$P(A|B)=\dfrac{P(AB)}{P(B)}$ với $P(B)>0$.` },
      { term: "Hai biến cố độc lập", text: r`$A,B$ độc lập $\Leftrightarrow P(AB)=P(A)P(B)$ (hay $P(A|B)=P(A)$ khi $P(B)>0$).` },
    ],
    formulas: [
      { name: "Xác suất có điều kiện", latex: r`P(A|B)=\frac{P(AB)}{P(B)}` },
      { name: "Công thức nhân", latex: r`P(AB)=P(B)\,P(A|B)` },
      { name: "Xác suất toàn phần", latex: r`P(B)=P(A)P(B|A)+P(\overline A)P(B|\overline A)` },
      { name: "Công thức Bayes", latex: r`P(A|B)=\frac{P(A)P(B|A)}{P(A)P(B|A)+P(\overline A)P(B|\overline A)}` },
    ],
    mindmap: {
      root: "Xác suất có điều kiện",
      branches: [
        {
          label: "Định nghĩa cơ bản",
          children: [
            r`$P(A|B)=\frac{P(AB)}{P(B)}$ ($P(B)>0$)`,
            r`Biến cố đối: $P(\overline{A}|B)=1-P(A|B)$`,
            r`Không hoàn lại: thu hẹp không gian mẫu`,
          ],
        },
        {
          label: "Quy tắc nhân & Độc lập",
          children: [
            r`$P(AB)=P(A)P(B|A)=P(B)P(A|B)$`,
            r`Độc lập $\Leftrightarrow P(AB)=P(A)P(B)$`,
            r`Độc lập $\Rightarrow P(A|B)=P(A)$`,
          ],
        },
        {
          label: "Xác suất toàn phần",
          children: [
            r`$P(A)=P(B)P(A|B)+P(\overline{B})P(A|\overline{B})$`,
            r`Cộng xác suất các nhánh dẫn tới $A$`,
          ],
        },
        {
          label: "Công thức Bayes & Sơ đồ cây",
          children: [
            r`$P(B|A)=\frac{P(B)P(A|B)}{P(A)}$`,
            r`Sơ đồ cây: nhân dọc nhánh, cộng giữa nhánh`,
            r`Ứng dụng: xét nghiệm y tế, kiểm định lỗi`,
          ],
        },
      ],
    },
    types: [
      {
        name: "Tính trực tiếp từ định nghĩa",
        method: [r`Xác định $A$, $B$ và các xác suất $P(AB)$, $P(B)$.`, r`Áp dụng công thức.`],
        exampleProblem: r`$P(B)=0{,}4$, $P(AB)=0{,}2$. Tính $P(A|B)$.`,
        exampleSolution: [r`$P(A|B)=\dfrac{0{,}2}{0{,}4}=0{,}5$.`],
      },
      {
        name: "Lấy lần lượt không hoàn lại",
        method: [r`Sau lần 1, cập nhật lại số phần tử còn lại.`, r`Dùng công thức nhân hoặc xác suất trực tiếp trên không gian thu hẹp.`],
        exampleProblem: r`Hộp 5 đỏ, 3 xanh. Lấy 2 bi. $P(\text{thứ 2 đỏ}\mid\text{thứ 1 đỏ})$?`,
        exampleSolution: [r`Còn 4 đỏ, 3 xanh $\Rightarrow\dfrac47$.`],
      },
      {
        name: "Xác suất toàn phần và Bayes (sơ đồ cây)",
        method: [r`Vẽ sơ đồ cây các trường hợp loại trừ nhau.`, r`Cộng các nhánh dẫn đến biến cố cần tìm (toàn phần).`, r`Tỉ lệ nhánh quan tâm trên tổng (Bayes).`],
        exampleProblem: r`Máy A: 60%, lỗi 2%; máy B: 40%, lỗi 5%. Biết sản phẩm lỗi, $P(A)$?`,
        exampleSolution: [r`$P(L)=0{,}012+0{,}02=0{,}032$.`, r`$P(A|L)=\dfrac{0{,}012}{0{,}032}=0{,}375$.`],
      },
    ],
    mistakes: [
      r`Nhầm $P(A|B)$ với $P(B|A)$.`,
      r`Dùng lại tổng ban đầu khi lấy không hoàn lại.`,
      r`Cho rằng hai biến cố xung khắc thì độc lập (thực ra xung khắc với xác suất dương thì **không** độc lập).`,
      r`Trong Bayes, quên tính xác suất toàn phần ở mẫu số.`,
    ],
    tips: [
      r`Vẽ sơ đồ cây: nhân dọc theo nhánh, cộng giữa các nhánh.`,
      r`Phép "biết rằng..." chính là điều kiện, đứng sau dấu $|$.`,
    ],
  },
];

export const TOPIC_META: Record<TopicId, { code: string; color: string }> = {
  "ks-ham": { code: "A", color: "#2f6bff" },
  "oxyz-vecto": { code: "B", color: "#7c4dff" },
  "so-dac-trung": { code: "C", color: "#06b6d4" },
  "nguyen-ham-tp": { code: "D", color: "#f59e0b" },
  "oxyz-pt": { code: "E", color: "#ec4899" },
  "xs-dk": { code: "F", color: "#10b981" },
};

export const TOPIC_ORDER: TopicId[] = ["ks-ham", "oxyz-vecto", "so-dac-trung", "nguyen-ham-tp", "oxyz-pt", "xs-dk"];
export const topicTitle = (id: TopicId) => LESSONS.find((l) => l.topic === id)!.title;
export const topicShortName: Record<TopicId, string> = {
  "ks-ham": "Khảo sát hàm số",
  "oxyz-vecto": "Vectơ & tọa độ Oxyz",
  "so-dac-trung": "Số đặc trưng ghép nhóm",
  "nguyen-ham-tp": "Nguyên hàm – Tích phân",
  "oxyz-pt": "PT mặt phẳng, đường thẳng, mặt cầu",
  "xs-dk": "Xác suất có điều kiện",
};
