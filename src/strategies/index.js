import { maCrossover } from "./maCrossover";

export const strategies = [maCrossover];

export function getStrategyById(id) {
    return strategies.find(s => s.id === id) || strategies[0];
}
