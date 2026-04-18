using Microsoft.EntityFrameworkCore;

namespace Mvds.Cookie.Infrastructure.Persistence;

public sealed class CookieDbContext : DbContext
{
    public CookieDbContext(DbContextOptions<CookieDbContext> options)
        : base(options)
    {
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(CookieDbContext).Assembly);
    }
}
