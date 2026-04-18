using FluentAssertions;

namespace Mvds.Cookie.Infrastructure.Tests;

public sealed class SanityTests
{
    [Fact]
    public void Truth_is_true()
    {
        true.Should().BeTrue();
    }
}
