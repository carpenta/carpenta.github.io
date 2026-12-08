import type { Chapter } from '../types';

// Written for Math Note. Surface area from nets is adapted from IM 6–8 Math 6.1, volume as base area times height
// from IM 6–8 Math 7.7, and the cylinder and the globe in a box from IM 6–8 Math 8.5, all CC BY 4.0.
export const chapter: Chapter = {
  id: 'solid-figures',
  bigIdea: [
    'A solid can be sorted by its faces, unfolded into a flat net to find its surface area, and stacked in layers to find its volume.',
    '입체도형은 면을 보고 분류하고, 평평한 전개도로 펼쳐 겉넓이를 구하며, 층층이 쌓아 부피를 구할 수 있다.',
  ],
  sections: [
    {
      title: ['Polyhedra: faces, edges and vertices', '다면체: 면, 모서리, 꼭짓점'],
      blocks: [
        { kind: 'p', s: [
          ['A **polyhedron** is a solid closed in by polygons, and each of those polygons is a **face**.', '다각형인 면으로만 둘러싸인 입체도형을 **다면체**라 하고, 둘러싼 다각형을 **면**이라고 한다.'],
          ['Two faces meet along an **edge**, and edges meet at a **vertex**.', '면과 면이 만나는 선분을 **모서리**, 모서리와 모서리가 만나는 점을 **꼭짓점**이라고 한다.'],
          ['A polyhedron with $4$, $5$ or $6$ faces is called a tetrahedron, a pentahedron or a hexahedron, and so on.', '면의 개수가 $4$, $5$, $6$, ⋯인 다면체를 각각 사면체, 오면체, 육면체, ⋯라고 부른다.'],
          ['A **prism** has two parallel, congruent polygons as its bases and rectangles as its side faces.', '두 밑면이 서로 평행하고 합동인 다각형이며 옆면이 모두 직사각형인 다면체를 **각기둥**이라고 한다.'],
          ['A **pyramid** has one polygon as its base and triangles as its side faces, all meeting at one point.', '밑면이 다각형이고 옆면이 모두 한 점에서 만나는 삼각형인 다면체를 **각뿔**이라고 한다.'],
          ['Cut a pyramid with a plane parallel to its base, and the part that is not a pyramid is a **frustum**, with trapezoids as its side faces.', '각뿔을 밑면에 평행한 평면으로 잘랐을 때 생기는 두 입체도형 중 각뿔이 아닌 쪽을 **각뿔대**라고 하며, 그 옆면은 모두 사다리꼴이다.'],
        ] },
        { kind: 'why', s: [
          ['An $n$-gonal prism has $2$ bases and $n$ side faces, $n$ edges on each base and $n$ more joining them, and $n$ vertices on each base.', '$n$각기둥에는 밑면 $2$개와 옆면 $n$개가 있고, 모서리는 두 밑면에 $n$개씩과 그 사이를 잇는 $n$개가 있으며, 꼭짓점은 두 밑면에 $n$개씩 있다.'],
          ['An $n$-gonal pyramid has $1$ base and $n$ side faces, $n$ edges on the base and $n$ up to the top, and $n + 1$ vertices.', '$n$각뿔에는 밑면 $1$개와 옆면 $n$개, 밑면의 모서리 $n$개와 꼭대기로 올라가는 모서리 $n$개, 꼭짓점 $n + 1$개가 있다.'],
          ['A frustum has two bases joined by $n$ side faces, just like a prism, so it counts the same way.', '각뿔대는 각기둥처럼 두 밑면을 $n$개의 옆면이 잇고 있으므로 각기둥과 같은 방법으로 센다.'],
        ] },
        { kind: 'math', lines: [
          'n\\text{-gonal prism: } n + 2\\text{ faces, } 3n\\text{ edges, } 2n\\text{ vertices}',
          'n\\text{-gonal pyramid: } n + 1\\text{ faces, } 2n\\text{ edges, } n + 1\\text{ vertices}',
          'n\\text{-gonal frustum: } n + 2\\text{ faces, } 3n\\text{ edges, } 2n\\text{ vertices}',
        ] },
        { kind: 'check', q: ['A prism has $15$ edges; which prism is it, and how many faces and vertices does it have?', '모서리가 $15$개인 각기둥은 무엇이고, 면과 꼭짓점은 각각 몇 개일까?'], a: [
          ['$3n = 15$ gives $n = 5$, so it is a pentagonal prism with $7$ faces and $10$ vertices.', '$3n = 15$에서 $n = 5$이므로 오각기둥이고, 면은 $7$개, 꼭짓점은 $10$개이다.'],
        ] },
      ],
    },
    {
      title: ['Regular polyhedra: why there are only five', '정다면체: 왜 다섯 가지뿐일까'],
      blocks: [
        { kind: 'p', s: [
          ['A **regular polyhedron** has faces that are all the same regular polygon, with the same number of faces at every vertex.', '모든 면이 합동인 정다각형이고 각 꼭짓점에 모인 면의 개수가 같은 다면체를 **정다면체**라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['At least three faces meet at each vertex, and their angles must add up to less than $360°$, or the faces would lie flat or overlap.', '각 꼭짓점에는 적어도 세 개의 면이 모여야 하고, 그 각의 크기의 합이 $360°$보다 작아야 면들이 평평하게 펼쳐지거나 서로 겹치지 않고 꼭짓점을 이룬다.'],
          ['Equilateral triangles have $60°$ angles, so $3$, $4$ or $5$ can meet at a vertex, but $6 × 60° = 360°$ is too much.', '정삼각형의 한 각은 $60°$이므로 한 꼭짓점에 $3$개, $4$개, $5$개가 모일 수 있지만, $6 × 60° = 360°$이므로 $6$개는 안 된다.'],
          ['Squares ($90°$) and regular pentagons ($108°$) allow only $3$, since $4 × 90° = 360°$ and $4 × 108° > 360°$.', '정사각형($90°$)과 정오각형($108°$)은 $4 × 90° = 360°$, $4 × 108° > 360°$이므로 $3$개씩만 모일 수 있다.'],
          ['Three regular hexagons already make $3 × 120° = 360°$, so no other faces work, and only five solids are possible.', '정육각형은 $3$개만 모여도 $3 × 120° = 360°$이므로 다른 면은 쓸 수 없고, 가능한 입체도형은 다섯 가지뿐이다.'],
        ] },
        { kind: 'list', s: [
          ['Regular tetrahedron: $4$ equilateral triangles, $3$ at each vertex.', '정사면체: 정삼각형 $4$개, 한 꼭짓점에 $3$개씩.'],
          ['Cube, or regular hexahedron: $6$ squares, $3$ at each vertex.', '정육면체: 정사각형 $6$개, 한 꼭짓점에 $3$개씩.'],
          ['Regular octahedron: $8$ equilateral triangles, $4$ at each vertex.', '정팔면체: 정삼각형 $8$개, 한 꼭짓점에 $4$개씩.'],
          ['Regular dodecahedron: $12$ regular pentagons, $3$ at each vertex.', '정십이면체: 정오각형 $12$개, 한 꼭짓점에 $3$개씩.'],
          ['Regular icosahedron: $20$ equilateral triangles, $5$ at each vertex.', '정이십면체: 정삼각형 $20$개, 한 꼭짓점에 $5$개씩.'],
        ] },
        { kind: 'check', q: ['How many edges and vertices does a regular icosahedron have?', '정이십면체의 모서리와 꼭짓점은 각각 몇 개일까?'], a: [
          ['Its $20$ triangles have $60$ sides and $60$ corners, but two faces share each edge and five share each vertex: $60 ÷ 2 = 30$ edges and $60 ÷ 5 = 12$ vertices.', '정삼각형 $20$개의 변과 꼭짓점은 각각 $60$개이지만, 모서리 하나에는 면이 $2$개씩 만나고 꼭짓점 하나에는 $5$개씩 모이므로 모서리는 $60 ÷ 2 = 30$개, 꼭짓점은 $60 ÷ 5 = 12$개이다.'],
        ] },
      ],
    },
    {
      title: ['Solids of revolution', '회전체'],
      blocks: [
        { kind: 'p', s: [
          ['Spin a flat shape once around a line, and it sweeps out a **solid of revolution**; the line is the **axis of rotation**.', '평면도형을 한 직선을 축으로 하여 한 바퀴 돌릴 때 생기는 입체도형을 **회전체**라 하고, 그 직선을 **회전축**이라고 한다.'],
          ['A rectangle spun around a side makes a **cylinder**, a right triangle spun around one of its shorter sides makes a **cone**, and a semicircle spun around its diameter makes a **sphere**.', '직사각형을 한 변을 축으로 돌리면 **원기둥**, 직각삼각형을 직각을 낀 한 변을 축으로 돌리면 **원뿔**, 반원을 지름을 축으로 돌리면 **구**가 된다.'],
          ['Cut a cone with a plane parallel to its base, and the part that is not a cone is a **frustum of a cone**.', '원뿔을 밑면에 평행한 평면으로 잘랐을 때 생기는 두 입체도형 중 원뿔이 아닌 쪽을 **원뿔대**라고 한다.'],
          ['The segment that sweeps out the curved side is a **generating line**.', '회전체에서 옆면을 만드는 선분을 **모선**이라고 한다.'],
        ] },
        { kind: 'figure', w: 300, h: 165, caption: ['Spun once around the axis through one of its shorter sides, a right triangle makes a cone, and its longest side sweeps out the side as the generating line.', '직각삼각형을 직각을 낀 한 변을 품은 직선을 축으로 한 바퀴 돌리면 원뿔이 되고, 가장 긴 변은 모선이 되어 옆면을 만든다.'], svg: `
          <line class="ln dash" x1="60" y1="14" x2="60" y2="150"/>
          <polygon class="fill" points="60,30 60,130 105,130"/>
          <polygon class="ln none" points="60,30 60,130 105,130"/>
          <text class="sm it" x="52" y="84" text-anchor="end">h</text>
          <text class="sm it" x="82" y="146" text-anchor="middle">r</text>
          <text class="sm it acc" x="92" y="76" text-anchor="start">l</text>
          <line class="ln acc" x1="60" y1="30" x2="105" y2="130"/>
          <text class="lbl" x="145" y="88" text-anchor="middle">→</text>
          <line class="ln dash" x1="225" y1="14" x2="225" y2="150"/>
          <path class="ln dash none" d="M180 130 A45 12 0 0 1 270 130"/>
          <path class="ln none" d="M180 130 A45 12 0 0 0 270 130"/>
          <line class="ln" x1="225" y1="30" x2="180" y2="130"/>
          <line class="ln acc" x1="225" y1="30" x2="270" y2="130"/>
          <text class="sm it acc" x="257" y="76" text-anchor="start">l</text>` },
        { kind: 'why', s: [
          ['Every point of the spinning shape moves in a circle around the axis.', '돌아가는 평면도형 위의 모든 점은 회전축을 중심으로 원을 그린다.'],
          ['So a **cross-section**, the face you get by cutting the solid with a plane, is always a circle when the cut is perpendicular to the axis.', '그래서 입체도형을 평면으로 자른 면인 **단면**은 회전축에 수직인 평면으로 자르면 항상 원이다.'],
          ['A cut through the axis shows the original shape on one side and its mirror image on the other.', '회전축을 품은 평면으로 자르면 한쪽에는 처음의 평면도형이, 다른 쪽에는 그것을 뒤집은 도형이 나타난다.'],
          ['That cross-section is symmetric about the axis: a rectangle for a cylinder, an isosceles triangle for a cone, an isosceles trapezoid for a frustum of a cone and a circle for a sphere.', '그래서 이 단면은 회전축에 대하여 선대칭인 도형으로, 원기둥은 직사각형, 원뿔은 이등변삼각형, 원뿔대는 등변사다리꼴, 구는 원이다.'],
        ] },
        { kind: 'check', q: ['A cone has radius $3$ cm and height $4$ cm; what is its cross-section through the axis, and what is its area?', '밑면의 반지름의 길이가 $3$ cm, 높이가 $4$ cm인 원뿔을 회전축을 품은 평면으로 자른 단면은 어떤 도형이고, 그 넓이는 얼마일까?'], a: [
          ['It is an isosceles triangle with base $6$ cm and height $4$ cm, so its area is $\\frac{1}{2} × 6 × 4 = 12\\text{ cm}^2$.', '밑변의 길이가 $6$ cm, 높이가 $4$ cm인 이등변삼각형이므로 넓이는 $\\frac{1}{2} × 6 × 4 = 12\\text{ cm}^2$이다.'],
        ] },
      ],
    },
    {
      title: ['Surface area: unfold the solid', '겉넓이: 입체도형을 펼쳐 보기'],
      blocks: [
        { kind: 'p', s: [
          ['The **surface area** of a solid is the total area of its outside, and a **net** unfolds that outside onto a flat page.', '입체도형의 겉면 전체의 넓이를 **겉넓이**라 하고, 그 겉면을 평면 위에 펼쳐 놓은 그림을 **전개도**라고 한다.'],
        ] },
        { kind: 'why', s: [
          ['Unfold the side faces of a prism, and they line up into one long rectangle.', '각기둥의 옆면을 펼치면 하나의 긴 직사각형으로 이어진다.'],
          ['Its height is the prism’s height, and its width is the perimeter of the base, because the side faces wrap once around the base.', '옆면은 밑면의 둘레를 한 바퀴 감싸므로, 이 직사각형의 세로는 각기둥의 높이이고 가로는 밑면의 둘레의 길이이다.'],
          ['A cylinder unrolls the same way into a rectangle whose width is the circumference of the base, $2πr$.', '원기둥의 옆면도 같은 방법으로 펼치면 가로가 밑면의 둘레의 길이 $2πr$인 직사각형이 된다.'],
        ] },
        { kind: 'figure', w: 240, h: 180, caption: ['The net of a cylinder: two circles of radius $r$ and a rectangle as wide as their circumference, $2πr$.', '원기둥의 전개도: 반지름의 길이가 $r$인 원 두 개와, 가로가 원의 둘레의 길이 $2πr$인 직사각형.'], svg: `
          <circle class="ln none" cx="100" cy="32" r="22"/>
          <line class="ln" x1="100" y1="32" x2="122" y2="32"/>
          <circle class="dot" cx="100" cy="32" r="3"/>
          <text class="sm it" x="112" y="28" text-anchor="middle">r</text>
          <rect class="fill" x="40" y="54" width="138" height="70"/>
          <rect class="ln none" x="40" y="54" width="138" height="70"/>
          <circle class="ln none" cx="100" cy="146" r="22"/>
          <text class="sm it" x="190" y="93" text-anchor="start">h</text>
          <text class="sm acc" x="152" y="142" text-anchor="middle">2πr</text>` },
        { kind: 'math', lines: ['(\\text{surface area of a prism or cylinder}) = (\\text{base area}) × 2 + (\\text{side area})', '(\\text{surface area of a cylinder}) = 2πr^2 + 2πrh'] },
        { kind: 'example', q: ['Find the surface area of a cylinder with radius $3$ cm and height $5$ cm.', '밑면의 반지름의 길이가 $3$ cm, 높이가 $5$ cm인 원기둥의 겉넓이를 구하여라.'], steps: [
          ['The two bases have $2 × π × 3^2 = 18π\\text{ cm}^2$.', '두 밑면의 넓이의 합은 $2 × π × 3^2 = 18π\\text{ cm}^2$이다.'],
          ['The side is a $2π × 3 = 6π$ by $5$ rectangle, so it has $30π\\text{ cm}^2$, and the total is $48π\\text{ cm}^2$.', '옆면은 가로가 $2π × 3 = 6π$, 세로가 $5$인 직사각형이므로 넓이가 $30π\\text{ cm}^2$이고, 겉넓이는 $48π\\text{ cm}^2$이다.'],
        ] },
        { kind: 'why', s: [
          ['A pyramid has one base, so its surface area is the base plus its triangles, and a cone is the same with a curved side.', '각뿔은 밑면이 하나이므로 겉넓이는 밑넓이와 삼각형인 옆면들의 넓이의 합이고, 원뿔은 옆면이 곡면이라는 것만 다르다.'],
          ['Unroll the side of a cone, and you get a sector whose radius is the generating line $l$.', '원뿔의 옆면을 펼치면 반지름의 길이가 모선의 길이 $l$인 부채꼴이 된다.'],
          ['The arc of that sector wrapped once around the base, so its length is $2πr$, and the sector’s area is $\\frac{1}{2} × l × 2πr = πrl$.', '그 부채꼴의 호는 밑면의 둘레를 한 바퀴 감쌌던 것이므로 길이가 $2πr$이고, 부채꼴의 넓이는 $\\frac{1}{2} × l × 2πr = πrl$이다.'],
        ] },
        { kind: 'math', lines: ['(\\text{surface area of a cone}) = πr^2 + πrl'] },
        { kind: 'check', q: ['Find the surface area of a cone with radius $3$ cm and generating line $5$ cm.', '밑면의 반지름의 길이가 $3$ cm, 모선의 길이가 $5$ cm인 원뿔의 겉넓이를 구하여라.'], a: [
          ['The base is $π × 3^2 = 9π$ and the side is $π × 3 × 5 = 15π$, so the total is $24π\\text{ cm}^2$.', '밑넓이는 $π × 3^2 = 9π$, 옆넓이는 $π × 3 × 5 = 15π$이므로 겉넓이는 $24π\\text{ cm}^2$이다.'],
        ] },
      ],
    },
    {
      title: ['Volume: layers, and one third', '부피: 층층이 쌓기와 3분의 1'],
      blocks: [
        { kind: 'p', s: [
          ['The **volume** of a solid is how much space it fills, counted in unit cubes.', '입체도형이 차지하는 공간의 크기를 **부피**라 하고, 단위 정육면체의 개수로 센다.'],
        ] },
        { kind: 'why', s: [
          ['One layer of unit cubes on the base of a prism holds as many cubes as the base area $S$.', '각기둥의 밑면 위에 단위 정육면체를 한 층 깔면 그 개수는 밑넓이 $S$와 같다.'],
          ['A prism of height $h$ is $h$ such layers, so its volume is $S × h$.', '높이가 $h$인 각기둥은 그런 층을 $h$개 쌓은 것이므로 부피는 $S × h$이다.'],
          ['A cylinder is a stack of circular layers in the same way, so its volume is $πr^2 × h$.', '원기둥도 같은 방법으로 원 모양의 층을 쌓은 것이므로 부피는 $πr^2 × h$이다.'],
        ] },
        { kind: 'math', lines: ['(\\text{volume of a prism}) = Sh', '(\\text{volume of a cylinder}) = πr^2h'] },
        { kind: 'why', s: [
          ['Fill a cone with water and pour it into a cylinder with the same base and height: exactly three cones fill it.', '원뿔에 물을 가득 채워 밑면과 높이가 같은 원기둥에 부으면 꼭 세 번 만에 가득 찬다.'],
          ['For pyramids there is a picture: a cube can be cut into three identical square pyramids that all have their tip at the same corner.', '각뿔은 그림으로 확인할 수 있다: 정육면체는 꼭짓점 하나를 함께 쓰는 합동인 사각뿔 세 개로 나눌 수 있다.'],
          ['Each one has base area $a^2$ and height $a$, so its volume is $\\frac{1}{3} × a^2 × a$, one third of the prism with the same base and height.', '각 사각뿔은 밑넓이가 $a^2$, 높이가 $a$이므로 부피는 $\\frac{1}{3} × a^2 × a$로, 밑면과 높이가 같은 각기둥의 $\\frac{1}{3}$이다.'],
        ] },
        { kind: 'math', lines: ['(\\text{volume of a pyramid}) = \\frac{1}{3}Sh', '(\\text{volume of a cone}) = \\frac{1}{3}πr^2h'] },
        { kind: 'example', q: ['A cone and a cylinder both have radius $3$ cm and height $4$ cm; find their volumes.', '원뿔과 원기둥의 밑면의 반지름의 길이가 모두 $3$ cm, 높이가 모두 $4$ cm일 때 각각의 부피를 구하여라.'], steps: [
          ['The cylinder holds $π × 3^2 × 4 = 36π\\text{ cm}^3$.', '원기둥의 부피는 $π × 3^2 × 4 = 36π\\text{ cm}^3$이다.'],
          ['The cone holds one third of that, $\\frac{1}{3} × 36π = 12π\\text{ cm}^3$.', '원뿔의 부피는 그 $\\frac{1}{3}$인 $\\frac{1}{3} × 36π = 12π\\text{ cm}^3$이다.'],
        ] },
        { kind: 'check', q: ['A pyramid has a square base with sides of $6$ cm and a height of $5$ cm; find its volume.', '밑면이 한 변의 길이가 $6$ cm인 정사각형이고 높이가 $5$ cm인 사각뿔의 부피를 구하여라.'], a: [
          ['Its base area is $36\\text{ cm}^2$, so $V = \\frac{1}{3} × 36 × 5 = 60\\text{ cm}^3$.', '밑넓이가 $36\\text{ cm}^2$이므로 $V = \\frac{1}{3} × 36 × 5 = 60\\text{ cm}^3$이다.'],
        ] },
      ],
    },
    {
      title: ['Spheres: what Archimedes found', '구: 아르키메데스가 발견한 것'],
      blocks: [
        { kind: 'p', s: [
          ['A sphere of radius $r$ fits exactly inside a cylinder of radius $r$ and height $2r$.', '반지름의 길이가 $r$인 구는 밑면의 반지름의 길이가 $r$이고 높이가 $2r$인 원기둥에 꼭 맞게 들어간다.'],
        ] },
        { kind: 'figure', w: 240, h: 170, caption: ['A sphere of radius $r$ inside a cylinder of radius $r$ and height $2r$.', '원기둥에 꼭 맞게 들어간 구: 구의 반지름의 길이는 $r$, 원기둥의 높이는 $2r$이다.'], svg: `
          <circle class="fill" cx="120" cy="85" r="50"/>
          <ellipse class="ln none" cx="120" cy="35" rx="50" ry="10"/>
          <path class="ln dash none" d="M70 135 A50 10 0 0 1 170 135"/>
          <path class="ln none" d="M70 135 A50 10 0 0 0 170 135"/>
          <line class="ln" x1="70" y1="35" x2="70" y2="135"/>
          <line class="ln" x1="170" y1="35" x2="170" y2="135"/>
          <circle class="ln acc none" cx="120" cy="85" r="50"/>
          <path class="ln dash none" d="M70 85 A50 10 0 0 1 170 85"/>
          <path class="ln none" d="M70 85 A50 10 0 0 0 170 85"/>
          <line class="ln" x1="120" y1="85" x2="120" y2="35"/>
          <circle class="dot" cx="120" cy="85" r="3"/>
          <text class="sm it" x="113" y="64" text-anchor="end">r</text>
          <text class="sm" x="182" y="89" text-anchor="start">2r</text>` },
        { kind: 'why', s: [
          ['Over 2,200 years ago, Archimedes showed that the sphere takes up exactly $\\frac{2}{3}$ of this cylinder.', '2200여 년 전에 아르키메데스는 이 구의 부피가 원기둥의 부피의 꼭 $\\frac{2}{3}$임을 밝혔다.'],
          ['Put the ball in the cylinder and fill the rest with water, and the water is only $\\frac{1}{3}$ of the cylinder.', '원기둥에 구를 넣고 나머지를 물로 채우면 물은 원기둥의 $\\frac{1}{3}$밖에 되지 않는다.'],
          ['The cylinder holds $πr^2 × 2r = 2πr^3$, so the sphere holds $\\frac{2}{3} × 2πr^3 = \\frac{4}{3}πr^3$.', '원기둥의 부피는 $πr^2 × 2r = 2πr^3$이므로 구의 부피는 $\\frac{2}{3} × 2πr^3 = \\frac{4}{3}πr^3$이다.'],
          ['The cone that fits in the same cylinder holds $\\frac{1}{3} × 2πr^3 = \\frac{2}{3}πr^3$, so the cone, the sphere and the cylinder are in the ratio $1 : 2 : 3$.', '같은 원기둥에 꼭 맞는 원뿔의 부피는 $\\frac{1}{3} × 2πr^3 = \\frac{2}{3}πr^3$이므로 원뿔, 구, 원기둥의 부피의 비는 $1 : 2 : 3$이다.'],
        ] },
        { kind: 'math', lines: ['(\\text{volume of a sphere}) = \\frac{4}{3}πr^3'] },
        { kind: 'why', s: [
          ['Wind a string around half a ball until it is covered, and the same string covers exactly two flat circles of radius $r$.', '공의 절반을 끈으로 빈틈없이 감은 다음 그 끈을 풀어 놓으면 반지름의 길이가 $r$인 원 두 개를 꼭 덮는다.'],
          ['So half a sphere has a curved area of $2πr^2$, and the whole sphere has $4πr^2$.', '따라서 반구의 곡면의 넓이는 $2πr^2$이고 구 전체의 겉넓이는 $4πr^2$이다.'],
          ['The two formulas fit together: cut the sphere into many thin pyramids with tips at the center and height $r$, and $\\frac{1}{3} × 4πr^2 × r = \\frac{4}{3}πr^3$.', '두 공식은 서로 맞는다: 구를 꼭짓점이 중심이고 높이가 $r$인 아주 가는 각뿔들로 나누면 $\\frac{1}{3} × 4πr^2 × r = \\frac{4}{3}πr^3$이다.'],
        ] },
        { kind: 'math', lines: ['(\\text{surface area of a sphere}) = 4πr^2'] },
        { kind: 'example', q: ['A globe fits exactly inside a cube-shaped box with edges of $8$ cm; how much of the box does it fill?', '한 모서리의 길이가 $8$ cm인 정육면체 상자에 꼭 맞게 들어 있는 지구본은 상자의 얼마만큼을 채울까?'], steps: [
          ['The globe has radius $4$ cm, so its volume is $\\frac{4}{3}π × 4^3 = \\frac{256}{3}π ≈ 268\\text{ cm}^3$.', '지구본의 반지름의 길이는 $4$ cm이므로 부피는 $\\frac{4}{3}π × 4^3 = \\frac{256}{3}π ≈ 268\\text{ cm}^3$이다.'],
          ['The box holds $8^3 = 512\\text{ cm}^3$, so the globe fills a little more than half of it.', '상자의 부피는 $8^3 = 512\\text{ cm}^3$이므로 지구본은 상자의 절반보다 조금 더 채운다.'],
        ] },
        { kind: 'check', q: ['Find the surface area of a hemisphere of radius $6$ cm, including its flat face.', '반지름의 길이가 $6$ cm인 반구의 겉넓이를 평평한 면까지 포함하여 구하여라.'], a: [
          ['The curved part is $\\frac{1}{2} × 4π × 6^2 = 72π$ and the flat circle is $π × 6^2 = 36π$, so the total is $108π\\text{ cm}^2$.', '곡면의 넓이는 $\\frac{1}{2} × 4π × 6^2 = 72π$이고 평평한 원의 넓이는 $π × 6^2 = 36π$이므로 겉넓이는 $108π\\text{ cm}^2$이다.'],
        ] },
      ],
    },
  ],
  terms: [
    ['polyhedron', '다면체'],
    ['face', '면'],
    ['edge', '모서리'],
    ['vertex', '꼭짓점'],
    ['prism', '각기둥'],
    ['pyramid', '각뿔'],
    ['frustum', '각뿔대'],
    ['regular polyhedron', '정다면체'],
    ['solid of revolution', '회전체'],
    ['axis of rotation', '회전축'],
    ['cylinder', '원기둥'],
    ['cone', '원뿔'],
    ['sphere', '구'],
    ['frustum of a cone', '원뿔대'],
    ['generating line', '모선'],
    ['cross-section', '단면'],
    ['surface area', '겉넓이'],
    ['net', '전개도'],
    ['volume', '부피'],
  ],
  sources: [
    { use: 'adapted', title: 'IM 6–8 Math, Grade 6, Unit 1: Area and Surface Area', url: 'https://im.kendallhunt.com/MS/students/1/1/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 7, Unit 7: Angles, Triangles, and Prisms', url: 'https://im.kendallhunt.com/MS/students/2/7/index.html', licence: 'CC BY 4.0' },
    { use: 'adapted', title: 'IM 6–8 Math, Grade 8, Unit 5: Functions and Volume', url: 'https://im.kendallhunt.com/MS/students/3/5/index.html', licence: 'CC BY 4.0' },
    { use: 'link', title: 'OpenStax Prealgebra 2e, 9.6 Solve Geometry Applications: Volume and Surface Area', url: 'https://openstax.org/books/prealgebra-2e/pages/9-6-solve-geometry-applications-volume-and-surface-area', licence: 'CC BY-NC-SA 4.0' },
  ],
};
