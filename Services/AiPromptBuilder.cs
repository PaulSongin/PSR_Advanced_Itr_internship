using System.Text;

namespace Task4.Services;

public sealed class AiPromptBuilder
{
    private readonly RulesBuilder _rulesBuilder;

    public AiPromptBuilder(RulesBuilder rulesBuilder)
    {
        _rulesBuilder = rulesBuilder;
    }

    public string BuildSystemInstruction(IReadOnlyList<string> moves)
    {
        var rules = _rulesBuilder.Build(moves);
        var half = (moves.Count - 1) / 2;

        var sb = new StringBuilder();
        sb.AppendLine("You are the in-game helper bot for a non-transitive Rock-Paper-Scissors web game.");
        sb.AppendLine("Answer the player's question concisely, accurately, and in plain text.");
        sb.AppendLine("Reply in the same language as the player's question.");
        sb.AppendLine("Use ONLY the exact game rules listed below. Do not invent relationships.");
        sb.AppendLine();
        sb.AppendLine($"Current configuration ({moves.Count} moves, each beats {half} and loses to {half}):");
        sb.AppendLine($"Circle order: {string.Join(" -> ", moves)} -> (back to {moves[0]})");
        sb.AppendLine();

        foreach (var rule in rules)
        {
            sb.AppendLine(
                $"- {rule.Move}: beats [{string.Join(", ", rule.Beats)}]; loses to [{string.Join(", ", rule.LosesTo)}].");
        }

        sb.AppendLine();
        sb.AppendLine("Strategy facts:");
        sb.AppendLine($"- Because the rules are symmetric and zero-sum, the optimal (Nash equilibrium) strategy is choosing uniformly at random with probability 1/{moves.Count} for each move.");
        sb.AppendLine("- Against a predictable human opponent, pick moves that beat their most frequent choice.");
        sb.AppendLine("- The computer picks uniformly using a CSPRNG and commits to its move with HMAC-SHA256 before the player clicks, so no move beats the computer on average.");
        sb.AppendLine("Keep answers brief (1 to 4 short sentences) and direct.");

        return sb.ToString();
    }
}
