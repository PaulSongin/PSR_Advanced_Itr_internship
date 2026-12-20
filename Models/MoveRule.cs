namespace Task4.Models;

public record MoveRule(
    string Move,
    int Index,
    IReadOnlyList<string> Beats,
    IReadOnlyList<string> LosesTo);
