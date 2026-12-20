namespace Task4.Models;

public record RandomNameRequest(IReadOnlyList<string>? Exclude, int? Count);
