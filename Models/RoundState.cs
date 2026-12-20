namespace Task4.Models;

public sealed record RoundState(
    string RoundId,
    string[] Moves,
    int ComputerMoveIndex,
    string SecretKeyHex,
    string HmacHex,
    long CreatedAtUnixSeconds);
