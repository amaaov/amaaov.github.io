#include "pair_counts.hpp"
#include <atomic>
#include <cstdio>
#include <string>
#include <thread>

namespace reconstruction {
using Prefix = std::array<int,19>;

struct Search {
    const Schedules& schedules;
    int hidden;
    int status[512] = {}, due[512] = {}, letters[130] = {};
    bool seen[512] = {};
    std::uint64_t nodes = 0;
    std::vector<Prefix> prefixes;
    const Prefix* prefix = nullptr;

    Search(const Schedules& data, int free) : schedules(data), hidden(free) {
        for (int bit = 1; bit < 512; bit *= 2) {
            status[bit] = data.initial[5];
            due[bit] = data.states[status[bit]].latest;
        }
    }

    void run(const Prefix* task) {
        prefix = task;
        extend(0,0,hidden & -hidden,due[1]);
    }

    void extend(int i, int tail, int available, int deadline) {
        ++nodes;
        if (!prefix && i == int(Prefix{}.size())) {
            auto& start = prefixes.emplace_back();
            std::copy_n(letters,start.size(),start.begin());
            return;
        }
        if (i == 130) {
            std::string word;
            for (int j = 0; j < 126; ++j) word += char('1'+__builtin_ctz(letters[j]));
            std::puts(word.c_str());
            return;
        }
        int known = i >= 126 ? letters[i-126] : schedules.fixed[i];
        int options = (known ? known : available) & ~tail;
        if (prefix && i < int(prefix->size())) options &= (*prefix)[i];
        if (i >= 5) options &= ~letters[i-5];
        for (; options; options &= options-1) {
            int bit = options & -options;
            int large = tail | bit;
            int small = i < 4 ? large : large ^ letters[i-4];
            if (seen[large] || seen[small]) continue;
            int previous = status[bit], oldDue = due[bit];
            int next = available, limit = deadline;
            if (!known) {
                int state = i < 5 ? schedules.initial[i] : schedules.states[previous].after[i];
                if (!state) continue;
                int latest = schedules.states[state].latest;
                if (deadline <= i) {
                    limit = latest;
                    for (int rest = hidden ^ bit; rest; rest &= rest-1)
                        limit = std::min(limit,due[rest & -rest]);
                    if (limit <= i) continue;
                } else limit = std::min(deadline,latest);
                status[bit] = state;
                due[bit] = latest;
                // The highest available bit is the next unnamed ball.
                if (bit > available/2) {
                    int unused = hidden & ~available;
                    next |= unused & -unused;
                }
            }
            letters[i] = bit;
            if (i >= 4) seen[large] = seen[small] = true;
            extend(i+1,small,next,limit);
            if (i >= 4) seen[large] = seen[small] = false;
            status[bit] = previous;
            due[bit] = oldDue;
        }
    }
};
}

int main(int argc, char** argv) {
    using namespace reconstruction;
    if (argc != 2 || (std::string(argv[1]) != "12" && std::string(argv[1]) != "13")) return 2;
    bool adjacent = std::string(argv[1]) == "12";
    Schedules schedules(adjacent);
    int hidden = 511 ^ (adjacent ? 3 : 5);
    Search initial(schedules,hidden);
    initial.run(nullptr);
    std::atomic_size_t cursor{0}, finished{0};
    std::atomic<std::uint64_t> total{0};
    std::vector<std::thread> pool;
    const auto& tasks = initial.prefixes;
    for (int i = 0; i < 6; ++i) pool.emplace_back([&]{
        Search worker(schedules,hidden);
        for (;;) {
            auto j = cursor++;
            if (j >= tasks.size()) break;
            worker.nodes = 0;
            worker.run(&tasks[j]);
            total += worker.nodes;
            auto n = ++finished;
            if (n%100 == 0 || n == tasks.size())
                std::fprintf(stderr,"%zu/%zu prefixes, %llu nodes\n",n,tasks.size(),
                    static_cast<unsigned long long>(total.load()));
        }
    });
    for (auto& worker : pool) worker.join();
}
