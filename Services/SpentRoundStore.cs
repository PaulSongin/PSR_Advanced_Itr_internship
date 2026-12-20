using System.Collections.Concurrent;

namespace Task4.Services;

public sealed class SpentRoundStore
{
    public const long RoundTtlSeconds = 7200;
    private const long FutureSkewSeconds = 300;
    private const int PruneThreshold = 2048;

    private readonly ConcurrentDictionary<string, long> _spentRounds = new(StringComparer.Ordinal);

    public bool IsExpired(long createdAtUnixSeconds, long nowUnixSeconds) =>
        nowUnixSeconds - createdAtUnixSeconds > RoundTtlSeconds
        || createdAtUnixSeconds > nowUnixSeconds + FutureSkewSeconds;

    public bool TryMarkSpent(string roundId, long nowUnixSeconds)
    {
        PruneIfNeeded(nowUnixSeconds);
        return _spentRounds.TryAdd(roundId, nowUnixSeconds);
    }

    private void PruneIfNeeded(long nowUnixSeconds)
    {
        if (_spentRounds.Count <= PruneThreshold)
        {
            return;
        }

        var cutoff = nowUnixSeconds - RoundTtlSeconds;
        foreach (var entry in _spentRounds)
        {
            if (entry.Value < cutoff)
            {
                _spentRounds.TryRemove(entry.Key, out _);
            }
        }
    }
}
