"""Five-hit cycles, rotation quotient and then reversal quotient of qualifying pairs."""
from collections import defaultdict
from itertools import combinations
from compare import ac, blocks, hist, load


def census(n):
    def canonical(w):
        return min(blocks(w,n))
    groups = defaultdict(list)
    for hits in combinations(range(1,n),4):
        word = 'A'+''.join('A' if i in hits else 'B' for i in range(1,n))
        if word == canonical(word):
            groups[hist(word,4),ac(word)].append(word)
    pairs = [(a,b) for group in groups.values() for a,b in combinations(group,2)
             if max(load(a))!=max(load(b))]
    mirrored = {tuple(sorted(min(w,canonical(w[::-1])) for w in pair)) for pair in pairs}
    return n,sum(map(len,groups.values())),len(pairs),len(mirrored)


if __name__=='__main__':
    for n in range(16,29):
        print(*census(n))
