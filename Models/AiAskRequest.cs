namespace Task4.Models;

public record AiAskRequest(string Question, IReadOnlyList<string>? Moves);
