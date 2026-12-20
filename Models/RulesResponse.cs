namespace Task4.Models;

public record RulesResponse(
    IReadOnlyList<string> Moves,
    int BeatsCountPerMove,
    IReadOnlyList<MoveRule> Rules);
