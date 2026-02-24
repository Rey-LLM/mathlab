import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import * as math from "mathjs";

/* ═══════════════════════════════════════════════════════════
   LOCALIZATION
   ═══════════════════════════════════════════════════════════ */
const L = {
  ru: {
    appName: "MathLab",
    appSub: "Математическая лаборатория",
    tabs: { solve: "Решатель", graph: "Графики", build: "Конструктор", convert: "PY → JS" },
    solve: {
      title: "Введите выражение или формулу",
      placeholder: "Например: x^2 - 5x + 6 или derivative('sin(x)', 'x')",
      btn: "Решить",
      result: "Результат",
      examples: "Примеры",
      error: "Ошибка вычисления",
      history: "История",
      clearHist: "Очистить",
      noHist: "Пока пусто",
      categories: "Категории",
    },
    graph: {
      title: "Построение графиков f(x)",
      placeholder: "Введите f(x), например: sin(x)",
      add: "Добавить",
      clear: "Очистить",
      active: "Активные функции",
      templates: "Шаблоны",
      from: "от", to: "до",
    },
    build: {
      title: "Конструктор уравнений",
      type: "Тип уравнения",
      params: "Параметры",
      solve: "Решить",
      equation: "Уравнение",
    },
    convert: {
      title: "Python → JavaScript",
      py: "Python", js: "JavaScript",
      btn: "Конвертировать",
      copy: "Скопировать",
    },
    hints: { title: "Подсказки", close: "Закрыть" },
    lang: "EN",
    footer: "Ctrl+Enter — быстрый запуск",
    types: {
      quadratic: "Квадратное уравнение",
      derivative: "Производная",
      integral: "Интеграл",
      roots: "Корни уравнения",
      expression: "Вычисление",
    },
  },
  en: {
    appName: "MathLab",
    appSub: "Mathematical Laboratory",
    tabs: { solve: "Solver", graph: "Graphs", build: "Builder", convert: "PY → JS" },
    solve: {
      title: "Enter an expression or formula",
      placeholder: "e.g.: x^2 - 5x + 6 or derivative('sin(x)', 'x')",
      btn: "Solve",
      result: "Result",
      examples: "Examples",
      error: "Computation error",
      history: "History",
      clearHist: "Clear",
      noHist: "Empty",
      categories: "Categories",
    },
    graph: {
      title: "Plot graphs f(x)",
      placeholder: "Enter f(x), e.g.: sin(x)",
      add: "Add",
      clear: "Clear",
      active: "Active functions",
      templates: "Templates",
      from: "from", to: "to",
    },
    build: {
      title: "Equation Builder",
      type: "Equation type",
      params: "Parameters",
      solve: "Solve",
      equation: "Equation",
    },
    convert: {
      title: "Python → JavaScript",
      py: "Python", js: "JavaScript",
      btn: "Convert",
      copy: "Copy",
    },
    hints: { title: "Hints & Tips", close: "Close" },
    lang: "RU",
    footer: "Ctrl+Enter — quick run",
    types: {
      quadratic: "Quadratic equation",
      derivative: "Derivative",
      integral: "Integral",
      roots: "Equation roots",
      expression: "Evaluation",
    },
  },
};

/* ═══════════════════════════════════════════════════════════
   DATA: CATEGORIES, HINTS, BUILDER, TEMPLATES
   ═══════════════════════════════════════════════════════════ */
const CATEGORIES = (r) => [
  { id:"algebra", icon:"𝑥²", name:r?"Алгебра":"Algebra", items:[
    {label:r?"Квадратное":"Quadratic",expr:"x^2 - 5*x + 6"},
    {label:r?"Кубическое":"Cubic",expr:"x^3 - 6*x^2 + 11*x - 6"},
    {label:r?"Модуль":"Absolute",expr:"abs(x - 3) - 2"},
    {label:r?"Факториал":"Factorial",expr:"factorial(10)"},
    {label:r?"Комбинаторика":"Combinatorics",expr:"combinations(10, 3)"},
    {label:r?"Перестановки":"Permutations",expr:"permutations(8, 3)"},
  ]},
  { id:"trig", icon:"sin", name:r?"Тригонометрия":"Trigonometry", items:[
    {label:"sin² + cos²",expr:"sin(pi/4)^2 + cos(pi/4)^2"},
    {label:r?"Тангенс":"Tangent",expr:"tan(pi/3)"},
    {label:"arcsin",expr:"asin(0.5)"},
    {label:"arctan",expr:"atan(1)"},
    {label:r?"Гиперболический":"Hyperbolic",expr:"sinh(1) + cosh(1)"},
  ]},
  { id:"calculus", icon:"∫", name:r?"Мат. анализ":"Calculus", items:[
    {label:r?"Производная x³":"Derivative x³",expr:"derivative('x^3 + 2*x', 'x')"},
    {label:r?"Производная sin":"Derivative sin",expr:"derivative('sin(x)*x^2', 'x')"},
    {label:r?"Интеграл x²":"Integral x²",expr:"integrate('x^2', 0, 1)"},
    {label:r?"Интеграл sin":"Integral sin",expr:"integrate('sin(x)', 0, pi)"},
    {label:r?"Интеграл exp":"Integral exp",expr:"integrate('exp(-x^2)', -3, 3)"},
    {label:r?"Производная ln":"Derivative ln",expr:"derivative('log(x^2+1)', 'x')"},
  ]},
  { id:"matrix", icon:"[ ]", name:r?"Матрицы":"Matrices", items:[
    {label:r?"Определитель 2×2":"Det 2×2",expr:"det([[1, 2], [3, 4]])"},
    {label:r?"Определитель 3×3":"Det 3×3",expr:"det([[1,2,3],[4,5,6],[7,8,10]])"},
    {label:r?"Обратная":"Inverse",expr:"inv([[1, 2], [3, 4]])"},
    {label:r?"Умножение":"Multiply",expr:"multiply([[1,2],[3,4]], [[5,6],[7,8]])"},
    {label:r?"Транспонирование":"Transpose",expr:"transpose([[1,2,3],[4,5,6]])"},
  ]},
  { id:"complex", icon:"ℂ", name:r?"Комплексные":"Complex", items:[
    {label:"√(-4)",expr:"sqrt(-4)"},
    {label:r?"Степень i":"Power of i",expr:"i^4"},
    {label:r?"Модуль":"Modulus",expr:"abs(3 + 4i)"},
    {label:r?"Аргумент":"Argument",expr:"arg(1 + i)"},
  ]},
  { id:"stats", icon:"σ", name:r?"Статистика":"Statistics", items:[
    {label:r?"Среднее":"Mean",expr:"mean([2, 4, 6, 8, 10])"},
    {label:r?"Медиана":"Median",expr:"median([1, 3, 5, 7, 9, 11])"},
    {label:r?"Дисперсия":"Variance",expr:"variance([2, 4, 6, 8, 10])"},
    {label:r?"Ст. отклонение":"Std Dev",expr:"std([2, 4, 6, 8, 10])"},
  ]},
  { id:"misc", icon:"∞", name:r?"Разное":"Misc", items:[
    {label:r?"НОД":"GCD",expr:"gcd(24, 36)"},
    {label:r?"НОК":"LCM",expr:"lcm(12, 18)"},
    {label:r?"Логарифм":"Logarithm",expr:"log(100, 10)"},
    {label:r?"Степень":"Power",expr:"2^32"},
    {label:r?"Округление π":"Round π",expr:"round(pi, 8)"},
  ]},
];

const HINTS = (r) => r ? [
  {icon:"💡",title:"Операторы",text:"Используйте +, -, *, /, ^ для операций. Скобки () задают порядок."},
  {icon:"📐",title:"Тригонометрия",text:"sin, cos, tan, asin, acos, atan — углы в радианах. Используйте pi."},
  {icon:"∫",title:"Интегралы",text:"integrate('выражение', a, b) — определённый интеграл (Симпсон)."},
  {icon:"📊",title:"Производные",text:"derivative('выражение', 'x') — символьная производная."},
  {icon:"🔢",title:"Матрицы",text:"[[a,b],[c,d]] для матриц. det(), inv(), transpose(), multiply()."},
  {icon:"ℂ",title:"Комплексные",text:"Суффикс i: 3+4i. Функции: abs(), arg(), conj(), re(), im()."},
  {icon:"📈",title:"Графики",text:"Стройте несколько функций одновременно с настройкой диапазона X."},
  {icon:"🔧",title:"Конструктор",text:"Задайте тип уравнения, коэффициенты — получите формулу и решение."},
  {icon:"⇄",title:"Конвертер",text:"Python → JavaScript: функции, циклы, классы, self→this, True→true."},
  {icon:"⌨️",title:"Горячие клавиши",text:"Enter — решить. Ctrl+Enter — конвертировать."},
] : [
  {icon:"💡",title:"Operators",text:"Use +, -, *, /, ^ for operations. Parentheses () set order."},
  {icon:"📐",title:"Trigonometry",text:"sin, cos, tan, asin, acos, atan — angles in radians. Use pi."},
  {icon:"∫",title:"Integrals",text:"integrate('expr', a, b) — definite integral (Simpson's method)."},
  {icon:"📊",title:"Derivatives",text:"derivative('expr', 'x') — symbolic derivative."},
  {icon:"🔢",title:"Matrices",text:"[[a,b],[c,d]] for matrices. det(), inv(), transpose(), multiply()."},
  {icon:"ℂ",title:"Complex",text:"Suffix i: 3+4i. Functions: abs(), arg(), conj(), re(), im()."},
  {icon:"📈",title:"Graphs",text:"Plot multiple functions simultaneously with custom X range."},
  {icon:"🔧",title:"Builder",text:"Set equation type, coefficients — get formula and solution."},
  {icon:"⇄",title:"Converter",text:"Python → JavaScript: functions, loops, classes, self→this, True→true."},
  {icon:"⌨️",title:"Shortcuts",text:"Enter — solve. Ctrl+Enter — convert."},
];

const BUILDER_TYPES = (r) => [
  { id:"linear", name:r?"Линейное (ax + b = 0)":"Linear (ax + b = 0)",
    params:[{key:"a",label:"a",def:2},{key:"b",label:"b",def:-6}],
    build:p=>`${p.a}*x + (${p.b})`, display:p=>`${p.a}x + (${p.b}) = 0` },
  { id:"quadratic", name:r?"Квадратное (ax² + bx + c = 0)":"Quadratic (ax² + bx + c = 0)",
    params:[{key:"a",label:"a",def:1},{key:"b",label:"b",def:-5},{key:"c",label:"c",def:6}],
    build:p=>`${p.a}*x^2 + (${p.b})*x + (${p.c})`, display:p=>`${p.a}x² + (${p.b})x + (${p.c}) = 0` },
  { id:"cubic", name:r?"Кубическое (ax³ + bx² + cx + d = 0)":"Cubic (ax³ + bx² + cx + d = 0)",
    params:[{key:"a",label:"a",def:1},{key:"b",label:"b",def:-6},{key:"c",label:"c",def:11},{key:"d",label:"d",def:-6}],
    build:p=>`${p.a}*x^3+(${p.b})*x^2+(${p.c})*x+(${p.d})`, display:p=>`${p.a}x³+(${p.b})x²+(${p.c})x+(${p.d})=0` },
  { id:"exp", name:r?"Показательное (a·eᵇˣ + c = 0)":"Exponential (a·e^(bx) + c = 0)",
    params:[{key:"a",label:"a",def:1},{key:"b",label:"b",def:1},{key:"c",label:"c",def:-5}],
    build:p=>`${p.a}*exp(${p.b}*x)+(${p.c})`, display:p=>`${p.a}·e^(${p.b}x)+(${p.c})=0` },
  { id:"log", name:r?"Логарифмическое (a·ln(x) + b = 0)":"Logarithmic (a·ln(x) + b = 0)",
    params:[{key:"a",label:"a",def:2},{key:"b",label:"b",def:-3}],
    build:p=>`${p.a}*log(x)+(${p.b})`, display:p=>`${p.a}·ln(x)+(${p.b})=0` },
  { id:"trig", name:r?"Тригонометрическое (a·sin(bx) + c = 0)":"Trigonometric (a·sin(bx) + c = 0)",
    params:[{key:"a",label:"a",def:1},{key:"b",label:"b",def:1},{key:"c",label:"c",def:-0.5}],
    build:p=>`${p.a}*sin(${p.b}*x)+(${p.c})`, display:p=>`${p.a}·sin(${p.b}x)+(${p.c})=0` },
  { id:"poly4", name:r?"Полином 4-й степени":"4th degree polynomial",
    params:[{key:"a",label:"a",def:1},{key:"b",label:"b",def:-10},{key:"c",label:"c",def:35},{key:"d",label:"d",def:-50},{key:"e",label:"e",def:24}],
    build:p=>`${p.a}*x^4+(${p.b})*x^3+(${p.c})*x^2+(${p.d})*x+(${p.e})`, display:p=>`${p.a}x⁴+(${p.b})x³+(${p.c})x²+(${p.d})x+(${p.e})=0` },
  { id:"rational", name:r?"Рациональное ((ax+b)/(cx+d) = 0)":"Rational ((ax+b)/(cx+d) = 0)",
    params:[{key:"a",label:"a",def:2},{key:"b",label:"b",def:-6},{key:"c",label:"c",def:1},{key:"d",label:"d",def:3}],
    build:p=>`(${p.a}*x+(${p.b}))/(${p.c}*x+(${p.d}))`, display:p=>`(${p.a}x+(${p.b}))/(${p.c}x+(${p.d}))=0` },
];

const GRAPH_TMPL = (r) => [
  {label:r?"Парабола":"Parabola",expr:"x^2"},
  {label:r?"Синусоида":"Sine",expr:"sin(x)"},
  {label:r?"Кубическая":"Cubic",expr:"x^3-3*x"},
  {label:r?"Гаусс":"Gaussian",expr:"exp(-x^2)"},
  {label:r?"Логарифм":"Log",expr:"log(x+1)"},
  {label:r?"Тангенс":"Tan",expr:"tan(x)"},
  {label:r?"Абсолют":"Abs",expr:"abs(sin(x)*x)"},
  {label:r?"Гиперб.":"Hyp.",expr:"sinh(x)"},
];

const PY_TMPL = (r) => [
  {label:r?"Сортировка":"Bubble Sort",code:"def bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(0, n-i-1):\n            if arr[j] > arr[j+1]:\n                arr[j], arr[j+1] = arr[j+1], arr[j]\n    return arr"},
  {label:r?"Фибоначчи":"Fibonacci",code:"def fibonacci(n):\n    if n <= 1:\n        return n\n    a, b = 0, 1\n    for _ in range(2, n + 1):\n        a, b = b, a + b\n    return b"},
  {label:r?"Бинарный поиск":"Binary Search",code:"def binary_search(arr, target):\n    left, right = 0, len(arr) - 1\n    while left <= right:\n        mid = (left + right) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            left = mid + 1\n        else:\n            right = mid - 1\n    return -1"},
  {label:r?"Класс стек":"Stack Class",code:"class Stack:\n    def __init__(self):\n        self.items = []\n\n    def push(self, item):\n        self.items.append(item)\n\n    def pop(self):\n        if not self.is_empty():\n            return self.items.pop()\n        return None\n\n    def is_empty(self):\n        return len(self.items) == 0"},
];

/* ═══════════════════════════════════════════════════════════
   MATH ENGINE
   ═══════════════════════════════════════════════════════════ */
function numIntegrate(expr, a, b, n=1000) {
  const c = math.compile(expr); const h=(b-a)/n; let s=0;
  for(let i=0;i<=n;i++){const x=a+i*h;const y=c.evaluate({x});
    if(i===0||i===n)s+=y;else if(i%2===1)s+=4*y;else s+=2*y;}
  return(h/3)*s;
}
function findRoots(expr, rng=[-20,20], steps=4000) {
  const c=math.compile(expr);const roots=[];const h=(rng[1]-rng[0])/steps;let pY=null;
  for(let i=0;i<=steps;i++){const x=rng[0]+i*h;let y;
    try{y=c.evaluate({x})}catch{continue;}
    if(!isFinite(y)){pY=null;continue;}
    if(pY!==null&&pY*y<0){let lo=x-h,hi=x;
      for(let j=0;j<60;j++){const m=(lo+hi)/2;const ym=c.evaluate({x:m});
        if(!isFinite(ym))break;if(Math.abs(ym)<1e-14){lo=hi=m;break;}
        if(c.evaluate({x:lo})*ym<0)hi=m;else lo=m;}
      const r=(lo+hi)/2;if(!roots.some(v=>Math.abs(v-r)<1e-6))roots.push(r);}
    pY=y;}
  return roots.sort((a,b)=>a-b);
}
function smartSolve(input, lang) {
  const r=lang==="ru"; let steps=[];
  try {
    const intM=input.match(/integrate\(\s*'([^']+)'\s*,\s*([\d.eE+-]+)\s*,\s*([\d.a-z]+)\s*\)/);
    if(intM){let[,expr,a,b]=intM;a=math.evaluate(a);b=math.evaluate(b);
      steps.push(r?`Определённый интеграл ∫(${expr})dx от ${a} до ${b}`:`Definite integral ∫(${expr})dx from ${a} to ${b}`);
      steps.push(r?"Метод Симпсона (n=1000)":"Simpson's method (n=1000)");
      const v=numIntegrate(expr,a,b);steps.push(`≈ ${v.toFixed(10)}`);
      return{result:v.toFixed(10),steps,type:"integral"};}
    const derM=input.match(/derivative\(\s*'([^']+)'\s*,\s*'([^']+)'\s*\)/);
    if(derM){steps.push(r?`Производная: d/d${derM[2]}(${derM[1]})`:`Derivative: d/d${derM[2]}(${derM[1]})`);
      const d=math.simplify(math.derivative(derM[1],derM[2]));
      steps.push(r?"Применяем правила дифференцирования":"Applying differentiation rules");
      steps.push(`= ${d.toString()}`);return{result:d.toString(),steps,type:"derivative"};}
    if(input.includes("x")&&!input.includes("(x)")&&!input.includes("'")){
      try{const c=math.compile(input);c.evaluate({x:0});
        const y0=c.evaluate({x:0}),y1=c.evaluate({x:1}),ym1=c.evaluate({x:-1});
        const a=(y1+ym1-2*y0)/2,b=(y1-ym1)/2,cc=y0;
        if(Math.abs(a)>1e-10){const D=b*b-4*a*cc;
          steps.push(r?`Коэффициенты: a=${a.toFixed(4)}, b=${b.toFixed(4)}, c=${cc.toFixed(4)}`:`Coefficients: a=${a.toFixed(4)}, b=${b.toFixed(4)}, c=${cc.toFixed(4)}`);
          steps.push(`D = b²−4ac = ${D.toFixed(6)}`);
          if(D>=0){const x1=(-b+Math.sqrt(D))/(2*a),x2=(-b-Math.sqrt(D))/(2*a);
            steps.push(r?`D ≥ 0 → два вещественных корня`:`D ≥ 0 → two real roots`);
            steps.push(`x₁ = ${x1.toFixed(6)}`);steps.push(`x₂ = ${x2.toFixed(6)}`);
            return{result:`x₁=${x1.toFixed(6)}, x₂=${x2.toFixed(6)}`,steps,type:"quadratic"};}
          else{const re=(-b/(2*a)).toFixed(6),im=(Math.sqrt(-D)/(2*a)).toFixed(6);
            steps.push(r?`D < 0 → комплексные корни`:`D < 0 → complex roots`);
            steps.push(`x₁ = ${re} + ${im}i`);steps.push(`x₂ = ${re} − ${im}i`);
            return{result:`x₁=${re}+${im}i, x₂=${re}−${im}i`,steps,type:"quadratic"};}}
        steps.push(r?`Ищем корни f(x) = ${input}`:`Finding roots of f(x) = ${input}`);
        steps.push(r?"Метод бисекции [-20, 20]":"Bisection on [-20, 20]");
        const roots=findRoots(input);
        if(roots.length>0){roots.forEach((rv,i)=>steps.push(`x₍${i+1}₎ ≈ ${rv.toFixed(8)}`));
          return{result:roots.map(rv=>rv.toFixed(6)).join(", "),steps,type:"roots"};}
        const val=c.evaluate({x:0});steps.push(`f(0) = ${val}`);
        return{result:`f(0)=${val}`,steps,type:"expression"};
      }catch{}}
    steps.push(r?`Вычисляем: ${input}`:`Evaluating: ${input}`);
    const ev=math.evaluate(input);
    const res=typeof ev==="object"?math.format(ev,{precision:10}):ev;
    steps.push(`= ${res}`);return{result:String(res),steps,type:"expression"};
  }catch(e){return{error:e.message,steps,type:"error"};}
}

/* ═══════════════════════════════════════════════════════════
   PY→JS
   ═══════════════════════════════════════════════════════════ */
function py2js(code){
  let lines=code.split("\n"),res=[],stk=[0];
  for(let i=0;i<lines.length;i++){let l=lines[i],tr=l.trimStart(),ind=l.length-tr.length;
    if(tr===""||tr.startsWith("#")){res.push(tr.startsWith("#")?" ".repeat(ind)+"//"+tr.slice(1):"");continue;}
    while(stk.length>1&&ind<stk[stk.length-1]){stk.pop();res.push(" ".repeat(stk[stk.length-1])+"}");}
    let c=tr;
    c=c.replace(/^def\s+(\w+)\s*\(([^)]*)\)\s*:/,"function $1($2) {");
    c=c.replace(/^class\s+(\w+)\s*(?:\(([^)]*)\))?\s*:/,(m,n,p)=>p?`class ${n} extends ${p} {`:`class ${n} {`);
    c=c.replace(/^if\s+(.+):$/,"if ($1) {");
    c=c.replace(/^elif\s+(.+):$/,"} else if ($1) {");
    c=c.replace(/^else\s*:$/,"} else {");
    c=c.replace(/^for\s+(\w+)\s+in\s+range\((\d+)(?:,\s*(\d+))?\)\s*:/,(m,v,a,b)=>b?`for (let ${v}=${a};${v}<${b};${v}++) {`:`for (let ${v}=0;${v}<${a};${v}++) {`);
    c=c.replace(/^for\s+(\w+)\s+in\s+(.+):$/,"for (const $1 of $2) {");
    c=c.replace(/^while\s+(.+):$/,"while ($1) {");
    c=c.replace(/^return\s+(.+)$/,"return $1;");c=c.replace(/^return$/,"return;");
    c=c.replace(/^print\((.+)\)$/,"console.log($1);");
    c=c.replace(/len\((\w+)\)/g,"$1.length");
    c=c.replace(/\bTrue\b/g,"true").replace(/\bFalse\b/g,"false").replace(/\bNone\b/g,"null");
    c=c.replace(/\band\b/g,"&&").replace(/\bor\b/g,"||").replace(/\bnot\b/g,"!");
    c=c.replace(/(\w+)\s*\*\*\s*(\w+)/g,"Math.pow($1, $2)");
    c=c.replace(/(\w+)\s*\/\/\s*(\w+)/g,"Math.floor($1 / $2)");
    c=c.replace(/\bself\./g,"this.").replace(/\.append\(/g,".push(");
    if(/^\w+,\s*\w+\s*=\s*.+,\s*.+$/.test(c)&&!c.includes("function")){
      const[left,right]=c.split("=").map(s=>s.trim());
      const vs=left.split(",").map(s=>s.trim()),vls=right.split(",").map(s=>s.trim());
      if(vs.length===vls.length)c=`[${vs.join(", ")}] = [${vls.join(", ")}];`;}
    if(!/[{}]/.test(c)&&!c.endsWith(";")&&!c.endsWith("{")&&!c.startsWith("//")&&!c.startsWith("function")&&!c.startsWith("class")&&!c.startsWith("if")&&!c.startsWith("} else")&&!c.startsWith("for")&&!c.startsWith("while")&&c.trim())c+=";";
    if(c.endsWith("{"))stk.push(ind+2);
    res.push(" ".repeat(ind)+c);}
  while(stk.length>1){stk.pop();res.push(" ".repeat(stk[stk.length-1])+"}");}
  return res.join("\n");
}

/* ═══════════════════════════════════════════════════════════
   GRAPH CANVAS
   ═══════════════════════════════════════════════════════════ */
const GC=["#00f5d4","#f72585","#fee440","#7209b7","#4cc9f0","#ff6b35"];
function nStep(r){if(r<=0)return 1;const p=Math.pow(10,Math.floor(Math.log10(r)));const f=r/p;return(f<=1.5?1:f<=3?2:f<=7?5:10)*p;}

function GraphCanvas({expressions,xRange}){
  const cvRef=useRef(null),boxRef=useRef(null);
  useEffect(()=>{
    const cv=cvRef.current;if(!cv)return;
    const rc=boxRef.current.getBoundingClientRect();
    const dp=window.devicePixelRatio||1;cv.width=rc.width*dp;cv.height=rc.height*dp;
    const ctx=cv.getContext("2d");ctx.scale(dp,dp);
    const W=rc.width,H=rc.height;
    const p={t:28,r:28,b:38,l:52};const pW=W-p.l-p.r,pH=H-p.t-p.b;
    const[xMn,xMx]=xRange;
    let yMn=Infinity,yMx=-Infinity;
    const all=expressions.map(expr=>{const pts=[];
      try{const comp=math.compile(expr);
        for(let px=0;px<=pW;px++){const x=xMn+(px/pW)*(xMx-xMn);
          try{const y=comp.evaluate({x});
            if(isFinite(y)&&Math.abs(y)<1e5){pts.push({px,x,y});if(y<yMn)yMn=y;if(y>yMx)yMx=y;}
            else pts.push(null);}catch{pts.push(null);}}}catch{}return pts;});
    if(!isFinite(yMn)){yMn=-10;yMx=10;}
    const yP=(yMx-yMn)*0.08||1;yMn-=yP;yMx+=yP;
    const tX=x=>p.l+((x-xMn)/(xMx-xMn))*pW;
    const tY=y=>p.t+pH-((y-yMn)/(yMx-yMn))*pH;
    ctx.fillStyle="#080816";ctx.fillRect(0,0,W,H);
    const xs=nStep((xMx-xMn)/10),ys=nStep((yMx-yMn)/8);
    ctx.strokeStyle="rgba(255,255,255,0.04)";ctx.lineWidth=1;
    for(let x=Math.ceil(xMn/xs)*xs;x<=xMx;x+=xs){ctx.beginPath();ctx.moveTo(tX(x),p.t);ctx.lineTo(tX(x),p.t+pH);ctx.stroke();}
    for(let y=Math.ceil(yMn/ys)*ys;y<=yMx;y+=ys){ctx.beginPath();ctx.moveTo(p.l,tY(y));ctx.lineTo(p.l+pW,tY(y));ctx.stroke();}
    ctx.strokeStyle="rgba(255,255,255,0.16)";ctx.lineWidth=1.5;
    if(yMn<=0&&yMx>=0){ctx.beginPath();ctx.moveTo(p.l,tY(0));ctx.lineTo(p.l+pW,tY(0));ctx.stroke();}
    if(xMn<=0&&xMx>=0){ctx.beginPath();ctx.moveTo(tX(0),p.t);ctx.lineTo(tX(0),p.t+pH);ctx.stroke();}
    ctx.fillStyle="rgba(255,255,255,0.28)";ctx.font="11px 'JetBrains Mono',monospace";ctx.textAlign="center";
    for(let x=Math.ceil(xMn/xs)*xs;x<=xMx;x+=xs)ctx.fillText(Number(x.toFixed(2)).toString(),tX(x),p.t+pH+20);
    ctx.textAlign="right";
    for(let y=Math.ceil(yMn/ys)*ys;y<=yMx;y+=ys)ctx.fillText(Number(y.toFixed(2)).toString(),p.l-7,tY(y)+4);
    expressions.forEach((expr,idx)=>{const pts=all[idx];const col=GC[idx%GC.length];
      ctx.strokeStyle=col;ctx.lineWidth=2.5;ctx.shadowColor=col;ctx.shadowBlur=10;
      ctx.beginPath();let st=false;
      for(const pt of pts){if(!pt){st=false;continue;}const py=tY(pt.y);
        if(py<p.t-60||py>p.t+pH+60){st=false;continue;}
        if(!st){ctx.moveTo(p.l+pt.px,py);st=true;}else ctx.lineTo(p.l+pt.px,py);}
      ctx.stroke();ctx.shadowBlur=0;});
    ctx.font="bold 12px 'JetBrains Mono',monospace";
    expressions.forEach((expr,idx)=>{const col=GC[idx%GC.length];const y=p.t+6+idx*20;
      ctx.fillStyle=col;ctx.fillRect(p.l+6,y,12,12);ctx.textAlign="left";ctx.fillText(`y=${expr}`,p.l+24,y+11);});
  },[expressions,xRange]);
  return(<div ref={boxRef} style={{width:"100%",height:380,borderRadius:14,overflow:"hidden",background:"#080816"}}>
    <canvas ref={cvRef} style={{width:"100%",height:"100%",display:"block"}}/></div>);
}

/* ═══════════════════════════════════════════════════════════
   STYLES
   ═══════════════════════════════════════════════════════════ */
const CSS=`
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,700;9..40,800&family=JetBrains+Mono:wght@400;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
body{overflow-x:hidden;}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes slideD{from{opacity:0;max-height:0}to{opacity:1;max-height:800px}}
@keyframes orbF1{0%,100%{transform:translate(0,0)}50%{transform:translate(35px,-25px)}}
@keyframes orbF2{0%,100%{transform:translate(0,0)}50%{transform:translate(-25px,35px)}}
@keyframes glow{0%,100%{box-shadow:0 0 20px rgba(0,245,212,0.08)}50%{box-shadow:0 0 40px rgba(0,245,212,0.15)}}

.ml-root{min-height:100vh;background:#06060e;color:#d0d0e8;font-family:'DM Sans',sans-serif;position:relative;overflow:hidden;}
.ml-root input:focus,.ml-root textarea:focus{border-color:rgba(0,245,212,0.35)!important;outline:none;}
.ml-root button{font-family:inherit;cursor:pointer;transition:all 0.2s;}
.ml-root button:hover{filter:brightness(1.12);}
.ml-root button:active{transform:scale(0.97);}

.ml-orb{position:fixed;border-radius:50%;pointer-events:none;z-index:0;}
.ml-o1{top:-180px;right:-180px;width:520px;height:520px;background:radial-gradient(circle,rgba(0,245,212,0.06) 0%,transparent 70%);animation:orbF1 22s ease-in-out infinite;}
.ml-o2{bottom:-200px;left:-120px;width:560px;height:560px;background:radial-gradient(circle,rgba(247,37,133,0.05) 0%,transparent 70%);animation:orbF2 28s ease-in-out infinite;}
.ml-o3{top:38%;left:52%;width:380px;height:380px;background:radial-gradient(circle,rgba(114,9,183,0.04) 0%,transparent 70%);}

.ml-card{background:rgba(255,255,255,0.025);border:1px solid rgba(255,255,255,0.055);border-radius:16px;padding:22px;backdrop-filter:blur(10px);transition:border-color 0.3s,box-shadow 0.3s;}
.ml-card:hover{border-color:rgba(255,255,255,0.09);}

.ml-inp{flex:1;padding:12px 15px;border-radius:10px;background:rgba(0,0,0,0.45);border:1px solid rgba(255,255,255,0.07);color:#fff;font-size:14px;font-family:'JetBrains Mono',monospace;transition:all 0.25s;}
.ml-btn{padding:12px 24px;border-radius:10px;border:none;background:linear-gradient(135deg,#00f5d4,#00bbf9);color:#06060e;font-weight:700;font-size:14px;white-space:nowrap;animation:glow 4s ease-in-out infinite;}
.ml-gh{padding:7px 13px;border-radius:8px;background:rgba(255,255,255,0.035);border:1px solid rgba(255,255,255,0.06);color:rgba(255,255,255,0.5);font-size:12px;font-weight:500;}
.ml-gh:hover{background:rgba(255,255,255,0.07);color:rgba(255,255,255,0.75);}
.ml-dng{padding:7px 14px;border-radius:8px;background:rgba(247,37,133,0.07);border:1px solid rgba(247,37,133,0.18);color:#f72585;font-size:12px;font-weight:600;}

.ml-tab{padding:10px 20px;border-radius:10px;background:transparent;border:1px solid transparent;color:rgba(255,255,255,0.35);font-size:13px;font-weight:600;display:flex;align-items:center;gap:7px;transition:all 0.3s;}
.ml-tab:hover{color:rgba(255,255,255,0.6);}
.ml-tab-a{background:rgba(0,245,212,0.07);border-color:rgba(0,245,212,0.13);color:#00f5d4!important;}

.ml-lbl{display:block;font-size:11px;font-weight:600;color:rgba(255,255,255,0.4);margin-bottom:8px;text-transform:uppercase;letter-spacing:0.8px;}

.ml-fi{animation:fadeUp 0.4s ease-out both;}
.ml-sd{animation:slideD 0.35s ease both;}

.ml-stp{display:flex;align-items:flex-start;gap:11px;animation:fadeUp 0.35s ease both;}
.ml-sn{width:24px;height:24px;border-radius:50%;flex-shrink:0;background:rgba(0,245,212,0.08);color:#00f5d4;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;font-family:'JetBrains Mono',monospace;}

.ml-hc{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.045);border-radius:11px;padding:14px;transition:all 0.25s;}
.ml-hc:hover{border-color:rgba(0,245,212,0.12);background:rgba(0,245,212,0.02);}

.ml-cb{padding:9px 14px;border-radius:9px;background:rgba(255,255,255,0.025);border:1px solid rgba(255,255,255,0.05);text-align:left;color:#d0d0e8;width:100%;transition:all 0.25s;}
.ml-cb:hover{border-color:rgba(0,245,212,0.15);background:rgba(0,245,212,0.03);}
.ml-cb-a{border-color:rgba(0,245,212,0.22)!important;background:rgba(0,245,212,0.05)!important;}

.ml-chip{padding:4px 11px;border-radius:16px;border:1px solid;font-size:12px;font-family:'JetBrains Mono',monospace;display:inline-flex;align-items:center;gap:7px;}

.ml-code{width:100%;min-height:240px;padding:14px;border-radius:11px;background:rgba(0,0,0,0.5);border:1px solid rgba(255,255,255,0.05);color:#d0d0e8;font-size:13px;font-family:'JetBrains Mono',monospace;resize:vertical;line-height:1.7;transition:all 0.25s;}

.ml-sb::-webkit-scrollbar{width:4px;}
.ml-sb::-webkit-scrollbar-track{background:transparent;}
.ml-sb::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:8px;}
`;

/* ═══════════════════════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════════════════════ */
export default function MathLab(){
  const[lang,setLang]=useState("ru");
  const[mode,setMode]=useState("solve");
  const[input,setInput]=useState("");
  const[solveRes,setSolveRes]=useState(null);
  const[history,setHistory]=useState([]);
  const[showHist,setShowHist]=useState(false);
  const[showHints,setShowHints]=useState(false);
  const[activeCat,setActiveCat]=useState(null);
  const[gExprs,setGExprs]=useState(["sin(x)"]);
  const[gInp,setGInp]=useState("");
  const[xR,setXR]=useState([-10,10]);
  const[bType,setBType]=useState(0);
  const[bParams,setBParams]=useState({});
  const[bRes,setBRes]=useState(null);
  const[pyIn,setPyIn]=useState("");
  const[jsOut,setJsOut]=useState("");

  const t=L[lang];const r=lang==="ru";
  const cats=useMemo(()=>CATEGORIES(r),[r]);
  const hints=useMemo(()=>HINTS(r),[r]);
  const bTypes=useMemo(()=>BUILDER_TYPES(r),[r]);
  const gTmpl=useMemo(()=>GRAPH_TMPL(r),[r]);
  const pyTmpl=useMemo(()=>PY_TMPL(r),[r]);

  useEffect(()=>{const bt=bTypes[bType];const p={};bt.params.forEach(pr=>p[pr.key]=pr.def);setBParams(p);setBRes(null);},[bType,bTypes]);

  const doSolve=useCallback(()=>{if(!input.trim())return;const res=smartSolve(input.trim(),lang);setSolveRes(res);
    if(!res.error)setHistory(h=>[{input:input.trim(),...res,time:Date.now()},...h].slice(0,50));},[input,lang]);
  const doAddG=useCallback(()=>{if(!gInp.trim())return;setGExprs(p=>[...p,gInp.trim()]);setGInp("");},[gInp]);
  const doBuild=useCallback(()=>{const bt=bTypes[bType];const expr=bt.build(bParams);
    const res=smartSolve(expr,lang);setBRes({display:bt.display(bParams),expr,...res});},[bType,bParams,bTypes,lang]);
  const doConvert=useCallback(()=>{if(!pyIn.trim())return;setJsOut(py2js(pyIn.trim()));},[pyIn]);

  const tabs=[{id:"solve",icon:"∑",l:t.tabs.solve},{id:"graph",icon:"📈",l:t.tabs.graph},{id:"build",icon:"🔧",l:t.tabs.build},{id:"convert",icon:"⇄",l:t.tabs.convert}];

  return(<>
    <style>{CSS}</style>
    <div className="ml-root">
      <div className="ml-orb ml-o1"/><div className="ml-orb ml-o2"/><div className="ml-orb ml-o3"/>

      {/* HEADER */}
      <header style={{position:"relative",zIndex:1,display:"flex",justifyContent:"space-between",alignItems:"center",padding:"18px 24px 0",maxWidth:1120,margin:"0 auto",flexWrap:"wrap",gap:12}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{fontSize:30,fontWeight:900,color:"#00f5d4",background:"rgba(0,245,212,0.07)",borderRadius:13,width:48,height:48,display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'JetBrains Mono',monospace",border:"1px solid rgba(0,245,212,0.12)"}}>λ</div>
          <div><h1 style={{fontSize:22,fontWeight:800,color:"#fff",letterSpacing:-0.5}}>{t.appName}</h1>
            <p style={{fontSize:10,opacity:0.3,letterSpacing:1.5,textTransform:"uppercase"}}>{t.appSub}</p></div>
        </div>
        <div style={{display:"flex",gap:7,alignItems:"center",flexWrap:"wrap"}}>
          <button className="ml-gh" onClick={()=>setShowHints(!showHints)}>💡 {t.hints.title}</button>
          {mode==="solve"&&<button className="ml-gh" onClick={()=>setShowHist(!showHist)}>⏱ {t.solve.history} ({history.length})</button>}
          <button onClick={()=>setLang(lang==="ru"?"en":"ru")} style={{padding:"7px 14px",borderRadius:8,fontWeight:700,fontSize:12,background:"rgba(114,9,183,0.1)",border:"1px solid rgba(114,9,183,0.22)",color:"#b388ff",cursor:"pointer",transition:"all 0.2s"}}>
            🌐 {t.lang}
          </button>
        </div>
      </header>

      {/* TABS */}
      <nav style={{position:"relative",zIndex:1,display:"flex",gap:5,padding:"16px 24px 0",maxWidth:1120,margin:"0 auto",flexWrap:"wrap"}}>
        {tabs.map(tb=>(<button key={tb.id} onClick={()=>setMode(tb.id)} className={`ml-tab ${mode===tb.id?"ml-tab-a":""}`}>
          <span style={{fontSize:15}}>{tb.icon}</span> {tb.l}
        </button>))}
      </nav>

      {/* HINTS */}
      {showHints&&<div className="ml-sd" style={{position:"relative",zIndex:1,maxWidth:1120,margin:"0 auto",padding:"14px 24px 0"}}>
        <div className="ml-card">
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <h3 style={{fontSize:15,fontWeight:700,color:"#fff"}}>💡 {t.hints.title}</h3>
            <button className="ml-gh" onClick={()=>setShowHints(false)}>{t.hints.close}</button></div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:8}}>
            {hints.map((h,i)=>(<div key={i} className="ml-hc">
              <div style={{display:"flex",gap:9,alignItems:"flex-start"}}>
                <span style={{fontSize:18}}>{h.icon}</span>
                <div><div style={{fontWeight:700,fontSize:12,color:"#fff",marginBottom:3}}>{h.title}</div>
                  <div style={{fontSize:11,lineHeight:1.5,color:"rgba(255,255,255,0.45)"}}>{h.text}</div></div>
              </div></div>))}
          </div>
        </div></div>}

      {/* MAIN */}
      <main key={mode} className="ml-fi" style={{position:"relative",zIndex:1,maxWidth:1120,margin:"0 auto",padding:"14px 24px 36px"}}>

        {/* ═══ SOLVE ═══ */}
        {mode==="solve"&&<div style={{display:"grid",gridTemplateColumns:"1fr 280px",gap:14}}>
          <div>
            <div className="ml-card">
              <label className="ml-lbl">{t.solve.title}</label>
              <div style={{display:"flex",gap:9}}>
                <input className="ml-inp" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doSolve()} placeholder={t.solve.placeholder} spellCheck={false}/>
                <button className="ml-btn" onClick={doSolve}>{t.solve.btn} →</button>
              </div>
            </div>
            {solveRes&&<div className="ml-card ml-fi" style={{marginTop:12}}>
              {solveRes.error?<div style={{display:"flex",gap:12,alignItems:"flex-start",background:"rgba(247,37,133,0.05)",border:"1px solid rgba(247,37,133,0.12)",borderRadius:11,padding:18,color:"#f72585"}}>
                <span style={{fontSize:20}}>⚠</span>
                <div><div style={{fontWeight:700,fontSize:13}}>{t.solve.error}</div><div style={{opacity:0.7,marginTop:3,fontSize:12}}>{solveRes.error}</div></div>
              </div>:<>
                <div style={{fontSize:11,fontWeight:700,color:"#00f5d4",textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>
                  {solveRes.type==="quadratic"&&"🔢 "+t.types.quadratic}
                  {solveRes.type==="derivative"&&"📐 "+t.types.derivative}
                  {solveRes.type==="integral"&&"∫ "+t.types.integral}
                  {solveRes.type==="roots"&&"🎯 "+t.types.roots}
                  {solveRes.type==="expression"&&"🧮 "+t.types.expression}
                </div>
                <div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:16}}>
                  {solveRes.steps.map((s,i)=>(<div key={i} className="ml-stp" style={{animationDelay:`${i*70}ms`}}>
                    <span className="ml-sn">{i+1}</span>
                    <span style={{fontSize:13,lineHeight:1.6,color:"rgba(255,255,255,0.7)",paddingTop:1}}>{s}</span>
                  </div>))}
                </div>
                <div style={{background:"rgba(0,245,212,0.04)",border:"1px solid rgba(0,245,212,0.1)",borderRadius:11,padding:16}}>
                  <div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1,color:"rgba(0,245,212,0.45)",marginBottom:5}}>{t.solve.result}</div>
                  <div style={{fontSize:20,fontWeight:800,color:"#00f5d4",fontFamily:"'JetBrains Mono',monospace",wordBreak:"break-all"}}>{String(solveRes.result)}</div>
                </div>
              </>}
            </div>}
            {showHist&&<div className="ml-card ml-fi" style={{marginTop:12}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <h3 style={{fontSize:14,fontWeight:700,color:"#fff"}}>⏱ {t.solve.history}</h3>
                <button className="ml-dng" onClick={()=>{setHistory([]);setShowHist(false);}}>{t.solve.clearHist}</button></div>
              {history.length===0?<p style={{opacity:0.3,textAlign:"center",padding:24,fontSize:13}}>{t.solve.noHist}</p>:
              <div className="ml-sb" style={{maxHeight:280,overflowY:"auto",display:"flex",flexDirection:"column",gap:5}}>
                {history.map((h,i)=>(<div key={i} style={{padding:"10px 12px",borderRadius:9,border:"1px solid rgba(255,255,255,0.035)",cursor:"pointer",background:"rgba(255,255,255,0.012)",transition:"all 0.2s"}} onClick={()=>setInput(h.input)}>
                  <div style={{fontFamily:"'JetBrains Mono',monospace",color:"#00f5d4",fontSize:12}}>{h.input}</div>
                  <div style={{fontSize:11,opacity:0.45,marginTop:2}}>→ {String(h.result).substring(0,55)}</div>
                </div>))}
              </div>}
            </div>}
          </div>
          <div>
            <div className="ml-card" style={{position:"sticky",top:14}}>
              <label className="ml-lbl">{t.solve.categories}</label>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                {cats.map(cat=>(<div key={cat.id}>
                  <button className={`ml-cb ${activeCat===cat.id?"ml-cb-a":""}`} onClick={()=>setActiveCat(activeCat===cat.id?null:cat.id)}>
                    <div style={{display:"flex",alignItems:"center",gap:9}}>
                      <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:13,color:"#00f5d4",width:28,textAlign:"center"}}>{cat.icon}</span>
                      <span style={{fontSize:12,fontWeight:600}}>{cat.name}</span>
                      <span style={{marginLeft:"auto",opacity:0.25,fontSize:11,transform:activeCat===cat.id?"rotate(180deg)":"",transition:"transform 0.2s"}}>▼</span>
                    </div>
                  </button>
                  {activeCat===cat.id&&<div className="ml-sd" style={{padding:"6px 0 2px 37px",display:"flex",flexDirection:"column",gap:3}}>
                    {cat.items.map((it,j)=>(<button key={j} className="ml-gh" style={{textAlign:"left",fontSize:11}} onClick={()=>{setInput(it.expr);setSolveRes(null);}}>{it.label}</button>))}
                  </div>}
                </div>))}
              </div>
            </div>
          </div>
        </div>}

        {/* ═══ GRAPH ═══ */}
        {mode==="graph"&&<div>
          <div className="ml-card">
            <label className="ml-lbl">{t.graph.title}</label>
            <div style={{display:"flex",gap:9,flexWrap:"wrap"}}>
              <input className="ml-inp" value={gInp} onChange={e=>setGInp(e.target.value)} onKeyDown={e=>e.key==="Enter"&&doAddG()} placeholder={t.graph.placeholder} spellCheck={false}/>
              <button className="ml-btn" onClick={doAddG}>{t.graph.add}</button>
              <button className="ml-dng" onClick={()=>setGExprs([])}>{t.graph.clear}</button>
            </div>
            <div style={{display:"flex",gap:9,marginTop:10,alignItems:"center",flexWrap:"wrap"}}>
              <span className="ml-lbl" style={{margin:0,fontSize:10}}>X {t.graph.from}:</span>
              <input type="number" value={xR[0]} onChange={e=>setXR([+e.target.value,xR[1]])} className="ml-inp" style={{width:72,flex:"none"}}/>
              <span className="ml-lbl" style={{margin:0,fontSize:10}}>{t.graph.to}:</span>
              <input type="number" value={xR[1]} onChange={e=>setXR([xR[0],+e.target.value])} className="ml-inp" style={{width:72,flex:"none"}}/>
            </div>
            <div style={{marginTop:10}}>
              <span className="ml-lbl" style={{marginBottom:5}}>{t.graph.templates}</span>
              <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                {gTmpl.map((g,i)=>(<button key={i} className="ml-gh" onClick={()=>setGInp(g.expr)}>{g.label}</button>))}
              </div>
            </div>
          </div>
          {gExprs.length>0&&<div className="ml-card ml-fi" style={{marginTop:12,padding:0,overflow:"hidden"}}><GraphCanvas expressions={gExprs} xRange={xR}/></div>}
          {gExprs.length>0&&<div className="ml-card" style={{marginTop:10}}>
            <span className="ml-lbl">{t.graph.active}</span>
            <div style={{display:"flex",flexWrap:"wrap",gap:7}}>
              {gExprs.map((expr,i)=>(<span key={i} className="ml-chip" style={{borderColor:GC[i%GC.length],color:GC[i%GC.length]}}>
                y={expr}<span style={{cursor:"pointer",opacity:0.5,fontSize:14}} onClick={()=>setGExprs(gExprs.filter((_,j)=>j!==i))}>×</span>
              </span>))}
            </div>
          </div>}
        </div>}

        {/* ═══ BUILDER ═══ */}
        {mode==="build"&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
          <div className="ml-card">
            <label className="ml-lbl">{t.build.type}</label>
            <div style={{display:"flex",flexDirection:"column",gap:5}}>
              {bTypes.map((bt,i)=>(<button key={bt.id} className={`ml-cb ${bType===i?"ml-cb-a":""}`} onClick={()=>setBType(i)}>
                <span style={{fontSize:12,fontWeight:600}}>{bt.name}</span>
              </button>))}
            </div>
          </div>
          <div>
            <div className="ml-card">
              <label className="ml-lbl">{t.build.params}</label>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(90px,1fr))",gap:9,marginBottom:14}}>
                {bTypes[bType].params.map(pr=>(<div key={pr.key}>
                  <div style={{fontSize:11,color:"rgba(255,255,255,0.35)",marginBottom:3,fontFamily:"'JetBrains Mono',monospace"}}>{pr.label} =</div>
                  <input type="number" value={bParams[pr.key]??pr.def} onChange={e=>setBParams({...bParams,[pr.key]:parseFloat(e.target.value)||0})} className="ml-inp" style={{width:"100%",flex:"none"}}/>
                </div>))}
              </div>
              <div style={{background:"rgba(255,255,255,0.025)",borderRadius:10,padding:12,marginBottom:14,fontFamily:"'JetBrains Mono',monospace",fontSize:14,color:"#fee440",textAlign:"center"}}>
                {bTypes[bType].display(bParams)}
              </div>
              <button className="ml-btn" style={{width:"100%"}} onClick={doBuild}>{t.build.solve} →</button>
            </div>
            {bRes&&<div className="ml-card ml-fi" style={{marginTop:12}}>
              {bRes.error?<div style={{color:"#f72585",fontSize:12}}>⚠ {bRes.error}</div>:<>
                <div style={{display:"flex",flexDirection:"column",gap:7,marginBottom:14}}>
                  {bRes.steps.map((s,i)=>(<div key={i} className="ml-stp" style={{animationDelay:`${i*70}ms`}}>
                    <span className="ml-sn">{i+1}</span>
                    <span style={{fontSize:12,lineHeight:1.6,color:"rgba(255,255,255,0.7)",paddingTop:1}}>{s}</span>
                  </div>))}
                </div>
                <div style={{background:"rgba(0,245,212,0.04)",border:"1px solid rgba(0,245,212,0.1)",borderRadius:11,padding:14}}>
                  <div style={{fontSize:10,textTransform:"uppercase",letterSpacing:1,color:"rgba(0,245,212,0.4)",marginBottom:4}}>{bRes.display}</div>
                  <div style={{fontSize:18,fontWeight:800,color:"#00f5d4",fontFamily:"'JetBrains Mono',monospace"}}>{String(bRes.result)}</div>
                </div>
              </>}
            </div>}
          </div>
        </div>}

        {/* ═══ CONVERT ═══ */}
        {mode==="convert"&&<div>
          <div className="ml-card" style={{marginBottom:14}}>
            <label className="ml-lbl">{t.convert.title}</label>
            <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
              {pyTmpl.map((tm,i)=>(<button key={i} className="ml-gh" onClick={()=>setPyIn(tm.code)}>{tm.label}</button>))}
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
            <div className="ml-card">
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}>
                <span style={{width:11,height:11,borderRadius:"50%",background:"#3572A5"}}/>
                <span style={{fontWeight:700,fontSize:13}}>{t.convert.py}</span></div>
              <textarea className="ml-code" value={pyIn} onChange={e=>setPyIn(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey))doConvert();}} placeholder="..." spellCheck={false}/>
              <button className="ml-btn" style={{marginTop:10,width:"100%"}} onClick={doConvert}>{t.convert.btn} ⇄</button>
            </div>
            <div className="ml-card">
              <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}>
                <span style={{width:11,height:11,borderRadius:"50%",background:"#f1e05a"}}/>
                <span style={{fontWeight:700,fontSize:13}}>{t.convert.js}</span></div>
              <textarea className="ml-code" value={jsOut} readOnly placeholder="..."/>
              {jsOut&&<button className="ml-gh" style={{marginTop:10,width:"100%"}} onClick={()=>navigator.clipboard?.writeText(jsOut)}>📋 {t.convert.copy}</button>}
            </div>
          </div>
        </div>}

      </main>

      <footer style={{position:"relative",zIndex:1,textAlign:"center",padding:"8px 0 28px",fontSize:11,color:"rgba(255,255,255,0.18)",display:"flex",justifyContent:"center",gap:12}}>
        <span>MathLab v2.0</span><span>·</span><span>math.js</span><span>·</span><span>{t.footer}</span>
      </footer>
    </div>
  </>);
}
