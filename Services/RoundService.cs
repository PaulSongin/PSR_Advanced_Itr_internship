using System.Security.Cryptography;
using Task4.Models;

namespace Task4.Services;

public sealed class RoundService
{
    private readonly TokenCipher _cipher;
    private readonly HmacGenerator _hmacGenerator;
    private readonly SpentRoundStore _spentRounds;
    private readonly OutcomeEvaluator _evaluator;

    public RoundService(
        TokenCipher cipher,
        HmacGenerator hmacGenerator,
        SpentRoundStore spentRounds,
        OutcomeEvaluator evaluator)
    {
        _cipher = cipher;
        _hmacGenerator = hmacGenerator;
        _spentRounds = spentRounds;
        _evaluator = evaluator;
    }

    public StartRoundResponse StartRound(string[] normalizedMoves)
    {
        var computerMoveIndex = RandomNumberGenerator.GetInt32(normalizedMoves.Length);
        var (secretKeyHex, hmacHex) = _hmacGenerator.CreateCommitment(normalizedMoves[computerMoveIndex]);
        var roundId = Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(16));

        var state = new RoundState(
            roundId,
            normalizedMoves,
            computerMoveIndex,
            secretKeyHex,
            hmacHex,
            DateTimeOffset.UtcNow.ToUnixTimeSeconds());

        return new StartRoundResponse(
            _cipher.Seal(state),
            hmacHex,
            HmacGenerator.AlgorithmName,
            normalizedMoves,
            normalizedMoves.Length);
    }

    public (bool Success, PlayRoundResponse? Response, string? Error) PlayRound(
        string roundToken,
        int playerMoveIndex)
    {
        if (string.IsNullOrWhiteSpace(roundToken))
            return (false, null, "Round token is required.");

        if (!_cipher.TryUnseal<RoundState>(roundToken, out var state) || state is null)
            return (false, null, "Invalid or corrupted round token.");

        var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        if (_spentRounds.IsExpired(state.CreatedAtUnixSeconds, now))
            return (false, null, "This round has expired. Start a new round.");

        if (state.Moves is null || state.Moves.Length < MoveValidator.MinMoves || state.Moves.Length % 2 == 0)
            return (false, null, "Invalid round state.");

        if (state.ComputerMoveIndex < 0 || state.ComputerMoveIndex >= state.Moves.Length)
            return (false, null, "Invalid round state.");

        if (playerMoveIndex < 0 || playerMoveIndex >= state.Moves.Length)
            return (false, null, $"Player move index must be between 0 and {state.Moves.Length - 1}.");

        if (!_spentRounds.TryMarkSpent(state.RoundId, now))
            return (false, null, "This round has already been played. Start a new round.");

        var outcome = _evaluator.Evaluate(playerMoveIndex, state.ComputerMoveIndex, state.Moves.Length);
        var playerMove = state.Moves[playerMoveIndex];
        var computerMove = state.Moves[state.ComputerMoveIndex];

        return (true, new PlayRoundResponse(
            outcome.ToString().ToLowerInvariant(),
            _evaluator.FormatSummary(outcome, playerMove, computerMove),
            playerMove, playerMoveIndex, computerMove, state.ComputerMoveIndex,
            state.HmacHex, state.SecretKeyHex, HmacGenerator.AlgorithmName, "hex", "utf-8"), null);
    }
}
