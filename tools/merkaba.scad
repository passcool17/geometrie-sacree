// Tétraèdre étoilé (Merkaba), arête de chaque tétraèdre = 40 mm. Union manifold.
e = 40; s = e / (2 * sqrt(2));
T1 = [[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]] * s;
T2 = -T1;
F = [[0,1,2],[0,3,1],[0,2,3],[1,3,2]];
// pose sur une pointe vers le bas : rotation pour mettre (-1,-1,-1) en bas
rotate([0, 0, 0]) union() { polyhedron(T1, F); polyhedron(T2, [[0,2,1],[0,1,3],[0,3,2],[1,2,3]]); }
