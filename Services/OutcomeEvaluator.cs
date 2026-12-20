using Task4.Models;

namespace Task4.Services;

public sealed class OutcomeEvaluator
{
    public GameOutcome Evaluate(int playerIndex, int computerIndex, int moveCount)
    {
        if (moveCount < MoveValidator.MinMoves || moveCount % 2 == 0)
        {
            throw new ArgumentOutOfRangeException(nameof(moveCount), "Move count must be an odd number >= 3.");
        }

        if (playerIndex < 0 || playerIndex >= moveCount)
        {
            throw new ArgumentOutOfRangeException(nameof(playerIndex));
        }

        if (computerIndex < 0 || computerIndex >= moveCount)
        {
            throw new ArgumentOutOfRangeException(nameof(computerIndex));
        }

        var half = (moveCount - 1) / 2;
        var diff = (computerIndex - playerIndex + moveCount) % moveCount;

        if (diff == 0)
        {
            return GameOutcome.Draw;
        }

        return diff <= half ? GameOutcome.Lose : GameOutcome.Win;
    }

    public string FormatSummary(GameOutcome outcome, string playerMove, string computerMove) => outcome switch
    {
        GameOutcome.Win => $"{playerMove} beats {computerMove}!",
        GameOutcome.Lose => $"{computerMove} beats {playerMove}!",
        _ => $"Both chose {playerMove} — it's a draw!"
    };
}
