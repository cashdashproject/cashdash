using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace serwer.Data
{
    public class ApplicationDbContext : IdentityDbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<Account> Accounts => Set<Account>();
        public DbSet<Player> Players => Set<Player>();
        public DbSet<SportType> SportTypes => Set<SportType>();
        public DbSet<SportMatch> SportMatches => Set<SportMatch>();
        public DbSet<Game> Games => Set<Game>();
        public DbSet<GameSession> GameSessions => Set<GameSession>();
        public DbSet<AccountStatus> AccountStatuses => Set<AccountStatus>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Account>()
                .HasIndex(a => a.Email)
                .IsUnique();

            modelBuilder.Entity<Account>()
                .HasIndex(a => a.Phone)
                .IsUnique();

            modelBuilder.Entity<Player>()
                .HasIndex(p => p.Nickname)
                .IsUnique();

            modelBuilder.Entity<SportType>()
                .HasIndex(st => st.Name)
                .IsUnique();

            modelBuilder.Entity<Player>()
                .Property(p => p.InTotal)
                .HasDefaultValue(0m);

            modelBuilder.Entity<Player>()
                .Property(p => p.OutTotal)
                .HasDefaultValue(0m);

            modelBuilder.Entity<SportMatch>()
                .Property(m => m.Score1)
                .HasDefaultValue(0);

            modelBuilder.Entity<SportMatch>()
                .Property(m => m.Score2)
                .HasDefaultValue(0);

            modelBuilder.Entity<SportMatch>()
                .Property(m => m.Mult1)
                .HasDefaultValue(1.0);

            modelBuilder.Entity<SportMatch>()
                .Property(m => m.Mult2)
                .HasDefaultValue(1.0);

            modelBuilder.Entity<SportMatch>()
                .Property(m => m.MultDraw)
                .HasDefaultValue(1.0);

            modelBuilder.Entity<Game>()
                .Property(g => g.Score)
                .HasDefaultValue(0);

            modelBuilder.Entity<GameSession>()
                .Property(gs => gs.IsClosed)
                .HasDefaultValue(false);

            modelBuilder.Entity<GameSession>()
                .Property(gs => gs.Multiplayer)
                .HasDefaultValue(false);

            modelBuilder.Entity<AccountStatus>()
                .Property(s => s.EmailVerified)
                .HasDefaultValue(false);

            modelBuilder.Entity<AccountStatus>()
                .Property(s => s.PhoneVerified)
                .HasDefaultValue(false);

            modelBuilder.Entity<AccountStatus>()
                .Property(s => s.AgeVerified)
                .HasDefaultValue(false);

            modelBuilder.Entity<Account>()
                .HasOne(a => a.Player)
                .WithOne(p => p.Account)
                .HasForeignKey<Player>(p => p.AccountId);

            modelBuilder.Entity<Account>()
                .HasOne(a => a.Status)
                .WithOne(s => s.Account)
                .HasForeignKey<AccountStatus>(s => s.UserId);

            modelBuilder.Entity<SportMatch>()
                .HasOne(m => m.SportType)
                .WithMany(st => st.Matches)
                .HasForeignKey(m => m.TypeId);

            modelBuilder.Entity<GameSession>()
                .HasOne(gs => gs.Player)
                .WithMany(p => p.GameSessions)
                .HasForeignKey(gs => gs.PlayerId);

            modelBuilder.Entity<GameSession>()
                .HasOne(gs => gs.Game)
                .WithMany(g => g.Sessions)
                .HasForeignKey(gs => gs.GameId);
        }
    }

    [Table("Acounts")]
    public class Account
    {
        [Key]
        public int Id { get; set; }

        [Required, MaxLength(256)]
        public string FirstName { get; set; } = string.Empty;

        [Required, MaxLength(256)]
        public string LastName { get; set; } = string.Empty;

        [Required, MaxLength(256)]
        public string Email { get; set; } = string.Empty;

        [Required, MaxLength(32)]
        public string Phone { get; set; } = string.Empty;

        [Required, MaxLength(64)]
        public string PasswordHash { get; set; } = string.Empty;

        public Player? Player { get; set; }
        public AccountStatus? Status { get; set; }
    }

    [Table("Players")]
    public class Player
    {
        [Key, ForeignKey(nameof(Account))]
        public int AccountId { get; set; }

        [Column(TypeName = "money")]
        public decimal Balance { get; set; }

        [Required, MaxLength(16)]
        public string Nickname { get; set; } = string.Empty;

        [Column(TypeName = "money")]
        public decimal InTotal { get; set; }

        [Column(TypeName = "money")]
        public decimal OutTotal { get; set; }

        public Account Account { get; set; } = null!;
        public ICollection<GameSession> GameSessions { get; set; } = new List<GameSession>();
    }

    [Table("SportTypes")]
    public class SportType
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.None)]
        public int Id { get; set; }

        [Required, MaxLength(256)]
        public string Name { get; set; } = string.Empty;

        public ICollection<SportMatch> Matches { get; set; } = new List<SportMatch>();
    }

    [Table("SportMatches")]
    public class SportMatch
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.None)]
        public int Id { get; set; }

        public DateTime Date { get; set; }

        public int TypeId { get; set; }

        [Required, MaxLength(256)]
        public string Name { get; set; } = string.Empty;

        [Required, MaxLength(256)]
        public string Team1 { get; set; } = string.Empty;

        [Required, MaxLength(256)]
        public string Team2 { get; set; } = string.Empty;

        public int Score1 { get; set; }
        public int Score2 { get; set; }

        public double Mult1 { get; set; } = 1;
        public double Mult2 { get; set; } = 1;
        public double? MultDraw { get; set; } = 1;

        [ForeignKey(nameof(TypeId))]
        public SportType SportType { get; set; } = null!;
    }

    [Table("Games")]
    public class Game
    {
        [Key]
        public int Id { get; set; }

        [Required, MaxLength(100)]
        public string Type { get; set; } = string.Empty;

        public int Score { get; set; }
        public int Duration { get; set; }

        public ICollection<GameSession> Sessions { get; set; } = new List<GameSession>();
    }

    [Table("GameSessions")]
    public class GameSession
    {
        [Key]
        public int Id { get; set; }

        public int PlayerId { get; set; }

        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }

        public bool IsClosed { get; set; }

        [Column(TypeName = "money")]
        public decimal? Prize { get; set; }

        [Column("multiplayer")]
        public bool Multiplayer { get; set; }

        [Column("game_id")]
        public int GameId { get; set; }

        [ForeignKey(nameof(PlayerId))]
        public Player Player { get; set; } = null!;

        [ForeignKey(nameof(GameId))]
        public Game Game { get; set; } = null!;
    }

    [Table("AccountStatuses")]
    public class AccountStatus
    {
        [Key, ForeignKey(nameof(Account))]
        public int UserId { get; set; }

        public bool EmailVerified { get; set; }
        public bool PhoneVerified { get; set; }
        public bool AgeVerified { get; set; }

        public Account Account { get; set; } = null!;
    }
}