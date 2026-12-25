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
    const std::string& observed;
    int status[512] = {}, due[512] = {}, letters[130] = {};
    bool seen[512] = {};
    std::uint64_t nodes = 0;
    std::vector<Prefix> prefixes;
    const Prefix* prefix = nullptr;

    Search(const Schedules& data, int free, const std::string& start)
        : schedules(data), hidden(free), observed(start) {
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
        if (i < int(observed.size())) options &= 1 << (observed[i]-'1');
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
    if (argc < 2 || argc > 3) return 2;
    const std::string observed = argc == 3 ? argv[2] : "";
    if (observed.size() > 126 || observed.find_first_not_of("123456789") != std::string::npos)
        return 2;
    std::string pair(argv[1]);
    int offset;
    if (pair == "12") offset = 49;
    else if (pair == "13") offset = 5;
    else if (pair == "14") offset = 37;
    else if (pair == "18") offset = 89;
    else if (pair == "19") offset = 99;
    else if (pair == "89") offset = 107;
    else return 2;
    int first = 1 << (pair[0]-'1'), second = 1 << (pair[1]-'1');
    Schedules schedules(first, second, offset, pair == "13" || pair == "14" ? 1 : -1);
    int hidden = 511 ^ (first | second);
    Search initial(schedules,hidden,observed);
    initial.run(nullptr);
    std::atomic_size_t cursor{0}, finished{0};
    std::atomic<std::uint64_t> total{0};
    std::vector<std::thread> pool;
    const auto& tasks = initial.prefixes;
    for (int i = 0; i < 6; ++i) pool.emplace_back([&]{
        Search worker(schedules,hidden,observed);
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
