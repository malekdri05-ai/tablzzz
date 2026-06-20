export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tighter">Dashboard</h1>
          <p className="text-muted-foreground">Overview of your restaurant performance today.</p>
        </div>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Placeholder cards */}
        {[
          { title: "Total Revenue", value: "DZD 45,231", change: "+20.1%" },
          { title: "Orders Today", value: "124", change: "+15%" },
          { title: "Active Tables", value: "8/12", change: "" },
          { title: "Avg. Ticket Size", value: "DZD 3,250", change: "+5%" },
        ].map((stat, i) => (
          <div key={i} className="rounded-[2rem] border border-border bg-card p-1.5 shadow-diffusion">
            <div className="rounded-[calc(2rem-0.375rem)] bg-card shadow-inner-core p-6 h-full flex flex-col justify-between">
              <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
              <div className="mt-4 flex items-baseline gap-2">
                <h3 className="text-3xl font-semibold tracking-tight">{stat.value}</h3>
                {stat.change && <span className="text-sm font-medium text-green-600">{stat.change}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
