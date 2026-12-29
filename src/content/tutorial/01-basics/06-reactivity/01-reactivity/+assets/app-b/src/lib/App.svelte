<script>
  import { Plot, Dot } from 'svelteplot';
  import data from './penguins.csv';

  const scheme = {
    Adelie: 'hotpink',
    Chinstrap: 'teal',
    Gentoo: 'orange'
  };

  let island = $state('Biscoe');
  const selected = $derived(
    data.filter((d) => d.island === island)
  );
</script>

<select bind:value={island} aria-label="Island">
  <option>Biscoe</option>
  <option>Dream</option>
  <option>Torgersen</option>
</select>

<Plot color={{ legend: true, scheme }} frame inset={5}>
  <Dot
    {data}
    x="bill_length_mm"
    y="body_mass_g"
    fill="gray"
    opacity={0.3}
    r={2} />
  <Dot
    data={selected}
    x="bill_length_mm"
    y="body_mass_g"
    fill="species" />
</Plot>
