using FluentAssertions;

namespace Mvds.Cookie.Domain.Tests;

public sealed class SanityTests
{
    [Fact]
    public void Truth_is_true()
    {
        true.Should().BeTrue();
    }
}
