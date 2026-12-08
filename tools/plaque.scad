// Plaque graine de vie + hexagramme, Ø 70 mm, socle 2,4 mm, traits en relief 1,2 mm (impression sans support).
$fn = 128; R = 14; w = 1.2; D = 70;
module ring(c, r) { translate(c) difference() { circle(r + w/2); circle(r - w/2); } }
module seg(a, b) { hull() { translate(a) circle(w/2, $fn=16); translate(b) circle(w/2, $fn=16); } }
pts = [for (k=[0:5]) [R*cos(90+60*k), R*sin(90+60*k)]];
ox = [for (k=[0:5]) [R*sqrt(3)*cos(120+60*k), R*sqrt(3)*sin(120+60*k)]];
cylinder(d = D, h = 2.4);
translate([0,0,2.4]) linear_extrude(1.2) intersection() {
  circle(d = D - 2);
  union() {
    ring([0,0], R); for (p = pts) ring(p, R);
    for (i = [0:2]) seg(ox[2*i], ox[(2*i+2)%6]);
    for (i = [0:2]) seg(ox[2*i+1], ox[(2*i+3)%6]);
    ring([0,0], 2*R + 4); ring([0,0], D/2 - 3);
  }
}
