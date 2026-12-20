namespace Task4.Services;

public sealed class MoveValidator
{
    public static readonly string[] DefaultMoves = ["Rock", "Paper", "Scissors"];

    public const int MinMoves = 3;
    public const int MaxMoves = 99;
    public const int MaxMoveNameLength = 40;

    public (bool IsValid, string[] NormalizedMoves, string? Error) ValidateAndNormalize(
        IReadOnlyList<string>? moves)
    {
        if (moves is null)
        {
            return (false, [], "Moves list is required.");
        }

        if (moves.Count < MinMoves)
        {
            return (false, [], $"At least {MinMoves} moves are required.");
        }

        if (moves.Count > MaxMoves)
        {
            return (false, [], $"At most {MaxMoves} moves are allowed.");
        }

        if (moves.Count % 2 == 0)
        {
            return (false, [], "The number of moves must be odd (3, 5, 7, ...).");
        }

        var normalized = new string[moves.Count];
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        for (var i = 0; i < moves.Count; i++)
        {
            var trimmed = moves[i]?.Trim() ?? string.Empty;

            if (string.IsNullOrEmpty(trimmed))
            {
                return (false, [], "Move names cannot be empty.");
            }

            if (trimmed.Length > MaxMoveNameLength)
            {
                return (false, [], $"Move name '{trimmed}' exceeds the maximum length of {MaxMoveNameLength} characters.");
            }

            if (!seen.Add(trimmed))
            {
                return (false, [], $"All move names must be unique (duplicate: '{trimmed}').");
            }

            normalized[i] = trimmed;
        }

        return (true, normalized, null);
    }
}
