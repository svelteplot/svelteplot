<script>
  import { Plot, Dot } from 'svelteplot';
  import data from './penguins.csv';
</script>

<Plot>
  <Dot {data} x="species" y="body_mass_g" fill="species" />
</Plot>
