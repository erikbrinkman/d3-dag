import { expect, test } from "bun:test";
import { type GraphLink, graph } from "../../graph/index.js";
import { sugiyama } from "../index.js";
import { coordQuad } from "./quad.js";
import { coordSimplex } from "./simplex.js";

type Link = GraphLink<undefined, boolean>;

test.each([
  [
    "coordSimplex()",
    coordSimplex().weight(({ data }: Link) => (data ? [1, 50, 8] : [1, 2, 8])),
  ],
  ["coordQuad()", coordQuad().vertWeak(({ data }: Link) => (data ? 50 : 1))],
] as const)("%s weights parallel links separately", (_, coord) => {
  for (const heavyFirst of [true, false]) {
    const grf = graph<undefined, boolean>();
    const source = grf.node(undefined);
    const target = grf.node(undefined);
    const heavy = source.child(target, heavyFirst);
    const light = source.child(target, !heavyFirst);
    sugiyama().coord(coord)(grf);
    const [near, far] = heavyFirst ? [heavy, light] : [light, heavy];
    const dist = ({ points }: Link) => Math.abs(points[1][0] - source.x);
    expect(dist(near)).toBeLessThan(dist(far));
  }
});
