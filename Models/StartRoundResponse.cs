namespace Task4.Models;

public record StartRoundResponse(
    string RoundToken,
    string Hmac,
    string Algorithm,
    IReadOnlyList<string> Moves,
    int MoveCount);
