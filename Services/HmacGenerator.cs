using System.Security.Cryptography;
using System.Text;

namespace Task4.Services;

public sealed class HmacGenerator
{
    public const string AlgorithmName = "HMAC-SHA256";
    private const int KeySizeBytes = 32;

    public (string SecretKeyHex, string HmacHex) CreateCommitment(string computerMove)
    {
        var keyBytes = RandomNumberGenerator.GetBytes(KeySizeBytes);
        var hmacBytes = HMACSHA256.HashData(keyBytes, Encoding.UTF8.GetBytes(computerMove));

        return (
            Convert.ToHexStringLower(keyBytes),
            Convert.ToHexStringLower(hmacBytes));
    }
}
