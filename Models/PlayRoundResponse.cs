namespace Task4.Models;

public record PlayRoundResponse(
    string Outcome,
    string Summary,
    string PlayerMove,
    int PlayerMoveIndex,
    string ComputerMove,
    int ComputerMoveIndex,
    string Hmac,
    string SecretKeyHex,
    string Algorithm,
    string KeyEncoding,
    string MessageEncoding);
