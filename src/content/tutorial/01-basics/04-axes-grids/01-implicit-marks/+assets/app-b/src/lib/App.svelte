<script>
  import { Plot, Dot, AxisX, AxisY } from 'svelteplot';
  import data from './penguins.csv';
</script>

<Plot grid frame>
  <Dot
    {data}
    x="bill_length_mm"
    y="body_mass_g"
    fill="species" />
  <AxisX title="Bill length (mm)" />
  <AxisY title="Body mass (g)" />
</Plot>
