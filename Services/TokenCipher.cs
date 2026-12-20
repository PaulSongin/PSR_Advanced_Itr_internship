using System.Buffers.Text;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace Task4.Services;

public sealed class TokenCipher
{
    private const int KeySizeBytes = 32;
    private const int NonceSizeBytes = 12;
    private const int TagSizeBytes = 16;

    private readonly byte[] _sealingKey;

    public TokenCipher()
    {
        var secret = Environment.GetEnvironmentVariable("ROUND_TOKEN_SECRET");
        _sealingKey = !string.IsNullOrWhiteSpace(secret)
            ? SHA256.HashData(Encoding.UTF8.GetBytes(secret))
            : RandomNumberGenerator.GetBytes(KeySizeBytes);
    }

    public string Seal<T>(T payload)
    {
        var plaintext = JsonSerializer.SerializeToUtf8Bytes(payload);
        var buffer = new byte[NonceSizeBytes + TagSizeBytes + plaintext.Length];

        var nonce = buffer.AsSpan(0, NonceSizeBytes);
        var tag = buffer.AsSpan(NonceSizeBytes, TagSizeBytes);
        var ciphertext = buffer.AsSpan(NonceSizeBytes + TagSizeBytes);

        RandomNumberGenerator.Fill(nonce);

        using var aes = new AesGcm(_sealingKey, TagSizeBytes);
        aes.Encrypt(nonce, plaintext, ciphertext, tag);

        return Base64Url.EncodeToString(buffer);
    }

    public bool TryUnseal<T>(string token, out T? payload)
    {
        payload = default;

        try
        {
            var buffer = Base64Url.DecodeFromChars(token);
            if (buffer.Length <= NonceSizeBytes + TagSizeBytes)
            {
                return false;
            }

            var nonce = buffer.AsSpan(0, NonceSizeBytes);
            var tag = buffer.AsSpan(NonceSizeBytes, TagSizeBytes);
            var ciphertext = buffer.AsSpan(NonceSizeBytes + TagSizeBytes);
            var plaintext = new byte[ciphertext.Length];

            using var aes = new AesGcm(_sealingKey, TagSizeBytes);
            aes.Decrypt(nonce, ciphertext, tag, plaintext);

            payload = JsonSerializer.Deserialize<T>(plaintext);
            return payload is not null;
        }
        catch (Exception ex) when (ex is FormatException or CryptographicException or JsonException or ArgumentException)
        {
            return false;
        }
    }
}
