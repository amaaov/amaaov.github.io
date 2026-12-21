#pragma once
#include <algorithm>
#include <array>
#include <cstdint>
#include <unordered_map>
#include <vector>

namespace reconstruction {
using Counts = std::uint64_t;
constexpr Counts goal = 0x0e0f0f0614140fULL;

// Seven byte lanes, each at most 20. The least significant underflowing
// lane always sets its high bit, even if a borrow reaches the next lane.
constexpr bool negative(Counts difference) {
    return (difference & 0x80808080808080ULL) != 0;
}

struct Schedule {
    int latest;
    int firstBuilt = 126;
    int after[126] = {};
};

struct Schedules {
    int fixed[126] = {};
    Counts cost[126] = {};
    int initial[6] = {};
    std::vector<Schedule> states = {{-1},{126}};

    explicit Schedules(bool adjacent) {
        const char* seed = "125643815942675948";
        const int second = adjacent ? 2 : 4;
        for (int i = 0; i < 126; ++i) {
            int j = adjacent ? (49 - i + 126) % 126 : (5 + i) % 126;
            int number = seed[j % 18] - '1';
            int bit = 1 << (number < 7 ? (number + j / 18) % 7 : number);
            fixed[i] = bit & (1 | second);
        }
        for (int i = 0; i < 126; ++i) {
            cost[i] = 1ULL << 48;
            for (int width : {4,5}) {
                for (int back = 0; back < width; ++back) {
                    int mask = 0;
                    for (int j = 0; j < width; ++j) mask |= fixed[(126+i-back+j)%126];
                    if (!mask) continue;
                    int type = mask == 1 ? 1 : mask == second ? 2 : 3;
                    cost[i] += 1ULL << (8 * (6 - 3*(width-4) - type));
                }
            }
        }
        for (int start = 0; start <= 5; ++start) {
            if (start == 5 || !fixed[start]) prepare(start);
        }
    }

private:
    struct Possibilities {
        std::vector<Counts> sums{0};
        std::vector<unsigned char> latest{126};
        void add(Counts sum, int position) {
            sums.push_back(sum);
            latest.push_back(position);
        }
    };
    std::unordered_map<Counts,int> index;

    // Merge the suffixes skipping this position and the suffixes using
    // it. On a tie the former have the later first occurrence.
    void prepare(int start) {
        index.clear();
        std::array<Possibilities,7> ring;
        for (int i = start+120; i >= 0; --i) {
            auto& out = ring[i%7];
            const auto& skip = ring[(i+1)%7];
            const auto& take = ring[(i+6)%7];
            if (fixed[i]) {
                out = skip;
                continue;
            }
            out.sums.clear();
            out.latest.clear();
            std::size_t j = 0;
            for (Counts rest : take.sums) {
                Counts sum = rest + cost[i];
                if (negative(goal - sum)) continue;
                while (j < skip.sums.size() && skip.sums[j] < sum) {
                    out.add(skip.sums[j],skip.latest[j]);
                    ++j;
                }
                if (j == skip.sums.size() || skip.sums[j] != sum) out.add(sum,i);
            }
            out.sums.insert(out.sums.end(),skip.sums.begin()+j,skip.sums.end());
            out.latest.insert(out.latest.end(),skip.latest.begin()+j,skip.latest.end());
        }
        initial[start] = start == 5 ? build(ring[0],goal,5)
                                    : build(ring[0],goal-cost[start],start+6);
    }

    int build(const Possibilities& table, Counts remaining, int earliest) {
        if (!remaining) return 1;
        auto at = std::lower_bound(table.sums.begin(),table.sums.end(),remaining);
        if (at == table.sums.end() || *at != remaining) return 0;
        int latest = table.latest[at-table.sums.begin()];
        if (latest < earliest) return 0;
        auto [it,inserted] = index.emplace(remaining,states.size());
        int id = it->second;
        if (inserted) states.push_back({latest});
        int stop = std::min(latest+1,states[id].firstBuilt);
        states[id].firstBuilt = std::min(earliest,states[id].firstBuilt);
        for (int j = earliest; j < stop; ++j) {
            if (fixed[j] || negative(remaining-cost[j])) continue;
            int next = build(table,remaining-cost[j],j+6);
            states[id].after[j] = next;
        }
        return id;
    }
};
}
