using System.Security.Cryptography;

namespace Task4.Services;

public sealed class MoveNameGenerator
{
    public IReadOnlyList<string> GenerateNames(IEnumerable<string>? exclude, int count)
    {
        var clampedCount = Math.Clamp(count, 1, 20);
        var excluded = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        if (exclude is not null)
        {
            foreach (var name in exclude)
            {
                if (!string.IsNullOrWhiteSpace(name))
                {
                    excluded.Add(name.Trim());
                }
            }
        }

        var available = MoveNamePool.BaseNames
            .Where(name => !excluded.Contains(name))
            .ToList();

        var result = new List<string>(clampedCount);

        while (result.Count < clampedCount && available.Count > 0)
        {
            var idx = RandomNumberGenerator.GetInt32(available.Count);
            var picked = available[idx];
            available.RemoveAt(idx);
            excluded.Add(picked);
            result.Add(picked);
        }

        var safetyCounter = 0;
        while (result.Count < clampedCount && safetyCounter < 500)
        {
            safetyCounter++;
            var prefix = MoveNamePool.Prefixes[RandomNumberGenerator.GetInt32(MoveNamePool.Prefixes.Length)];
            var baseName = MoveNamePool.BaseNames[RandomNumberGenerator.GetInt32(MoveNamePool.BaseNames.Length)];
            var candidate = $"{prefix} {baseName}";

            if (excluded.Add(candidate))
            {
                result.Add(candidate);
            }
        }

        return result;
    }
}
